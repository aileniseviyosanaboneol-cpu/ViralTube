import { Injectable, inject } from '@angular/core';
import { SettingsService } from './settings.service';

export interface YouTubeThumbnail {
  url: string;
  width: number;
  height: number;
}

export interface YouTubeVideoSnippet {
  publishedAt: string;
  channelId: string;
  title: string;
  description: string;
  thumbnails: { [key: string]: YouTubeThumbnail };
  channelTitle: string;
  tags: string[];
  categoryId: string;
  liveBroadcastContent: string;
  localized: {
    title: string;
    description: string;
  };
}

export interface YouTubeVideoStatistics {
  viewCount: string;
  likeCount: string;
  favoriteCount: string;
  commentCount: string;
}

export interface YouTubeVideo {
  kind: string;
  etag: string;
  id: string;
  snippet: YouTubeVideoSnippet;
  statistics: YouTubeVideoStatistics;
}

export interface YouTubeChannelSnippet {
  title: string;
  description: string;
  customUrl: string;
  publishedAt: string;
  thumbnails: { [key: string]: YouTubeThumbnail };
}

export interface YouTubeChannelStatistics {
  viewCount: string;
  subscriberCount: string;
  hiddenSubscriberCount: boolean;
  videoCount: string;
}

export interface YouTubeChannelContentDetails {
  relatedPlaylists: {
    likes: string;
    uploads: string;
  };
}

export interface YouTubeChannel {
  kind: string;
  etag: string;
  id: string;
  snippet: YouTubeChannelSnippet;
  statistics: YouTubeChannelStatistics;
  contentDetails: YouTubeChannelContentDetails;
}

export interface YouTubePlaylistItemSnippet {
    publishedAt: string;
    channelId: string;
    title: string;
    description: string;
    thumbnails: { [key: string]: YouTubeThumbnail };
    channelTitle: string;
    playlistId: string;
    position: number;
    resourceId: {
        kind: string;
        videoId: string;
    }
}

export interface YouTubePlaylistItem {
    kind: string;
    etag: string;
    id: string;
    snippet: YouTubePlaylistItemSnippet;
}

@Injectable({
  providedIn: 'root',
})
export class YouTubeService {
  private settingsService = inject(SettingsService);
  private apiUrl = 'https://www.googleapis.com/youtube/v3';

  private getApiKey(): string {
    const apiKey = this.settingsService.youtubeApiKey();
    if (!apiKey) {
      throw new Error('YouTube API Key is not set. Please add it in the Settings page to use this feature.');
    }
    return apiKey;
  }

  async getVideoDetails(videoId: string): Promise<YouTubeVideo | null> {
    const apiKey = this.getApiKey();
    const url = `${this.apiUrl}/videos?part=snippet,statistics&id=${videoId}&key=${apiKey}`;

    try {
      const response = await fetch(url);
      if (!response.ok) {
        const errorData = await response.json();
        console.error('YouTube API Error:', errorData);
        throw new Error(`Failed to fetch video details: ${errorData.error.message}`);
      }
      const data = await response.json();
      if (data.items && data.items.length > 0) {
        return data.items[0];
      }
      return null;
    } catch (error) {
      console.error('Error fetching video details:', error);
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('An unknown error occurred while fetching video details.');
    }
  }

  async getChannelDetails(channelId: string): Promise<YouTubeChannel | null> {
    const apiKey = this.getApiKey();
    const url = `${this.apiUrl}/channels?part=snippet,statistics,contentDetails&id=${channelId}&key=${apiKey}`;
    const response = await fetch(url);
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`Failed to fetch channel details: ${errorData.error.message}`);
    }
    const data = await response.json();
    return data.items && data.items.length > 0 ? data.items[0] : null;
  }
  
  async searchForChannel(query: string): Promise<string | null> {
    const apiKey = this.getApiKey();
    const url = `${this.apiUrl}/search?part=snippet&q=${encodeURIComponent(query)}&type=channel&maxResults=1&key=${apiKey}`;
    const response = await fetch(url);
    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Failed to search for channel: ${errorData.error.message}`);
    }
    const data = await response.json();
    return data.items && data.items.length > 0 ? data.items[0].id.channelId : null;
  }
  
  async getChannelVideos(playlistId: string, maxResults: number = 10): Promise<YouTubePlaylistItem[]> {
    const apiKey = this.getApiKey();
    const url = `${this.apiUrl}/playlistItems?part=snippet&playlistId=${playlistId}&maxResults=${maxResults}&key=${apiKey}`;
    const response = await fetch(url);
    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Failed to fetch channel videos: ${errorData.error.message}`);
    }
    const data = await response.json();
    return data.items || [];
  }
}