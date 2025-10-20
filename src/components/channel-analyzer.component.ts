import { Component, ChangeDetectionStrategy, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { YouTubeService, YouTubeChannel, YouTubePlaylistItem } from '../services/youtube.service';
import { GeminiService, ChannelAnalysis } from '../services/gemini.service';
import { TitleCardComponent } from './title-card.component';

@Component({
  selector: 'app-channel-analyzer',
  standalone: true,
  imports: [CommonModule, TitleCardComponent],
  templateUrl: './channel-analyzer.component.html',
  styleUrls: ['./channel-analyzer.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChannelAnalyzerComponent {
  private youtubeService = inject(YouTubeService);
  private geminiService = inject(GeminiService);

  channelUrl = signal('');
  channelDetails = signal<YouTubeChannel | null>(null);
  channelVideos = signal<YouTubePlaylistItem[]>([]);
  analysis = signal<ChannelAnalysis | null>(null);
  
  loading = signal(false);
  error = signal<string | null>(null);
  analysisState = signal<'idle' | 'fetching' | 'analyzing' | 'done'>('idle');

  updateUrl(event: Event) {
    this.channelUrl.set((event.target as HTMLInputElement).value);
  }

  private extractIdOrName(input: string): string | null {
    if (!input) return null;
    try {
      // Handle full URLs
      if (input.includes('youtube.com')) {
        const url = new URL(input);
        const pathParts = url.pathname.split('/').filter(p => p);
        // Look for standard channel URLs, custom URLs, or handles
        const channelIdx = pathParts.indexOf('channel');
        if (channelIdx !== -1 && pathParts[channelIdx + 1]) return pathParts[channelIdx + 1];
        const cIdx = pathParts.indexOf('c');
        if (cIdx !== -1 && pathParts[cIdx + 1]) return pathParts[cIdx + 1];
        if (pathParts[0] && pathParts[0].startsWith('@')) return pathParts[0];
      }
    } catch (e) {
      // Not a valid URL, treat as direct input
    }
    // Treat as direct input (ID, name, or handle)
    return input;
  }

  async analyzeChannel() {
    const input = this.channelUrl().trim();
    if (!input) return;

    const query = this.extractIdOrName(input);
    if (!query) {
      this.error.set('Invalid YouTube channel URL or name.');
      return;
    }

    this.loading.set(true);
    this.error.set(null);
    this.channelDetails.set(null);
    this.channelVideos.set([]);
    this.analysis.set(null);
    this.analysisState.set('fetching');

    try {
      let channelId: string | null = null;
      
      // Heuristic: If it starts with 'UC', it's likely a channel ID.
      if (query.startsWith('UC') && query.length > 20) {
        channelId = query;
      } else {
        channelId = await this.youtubeService.searchForChannel(query);
      }
      
      if (!channelId) {
        throw new Error(`Could not find a channel for "${query}". Please check the channel name or URL.`);
      }

      const details = await this.youtubeService.getChannelDetails(channelId);
      if (!details) {
        throw new Error('Channel details not found or could not be accessed.');
      }
      this.channelDetails.set(details);

      const uploadsPlaylistId = details.contentDetails.relatedPlaylists.uploads;
      const videos = await this.youtubeService.getChannelVideos(uploadsPlaylistId);
      this.channelVideos.set(videos);
      
      this.analysisState.set('analyzing');
      
      const analysisResult = await this.geminiService.generateChannelAnalysis(details, videos);
      this.analysis.set(analysisResult);
      this.analysisState.set('done');

    } catch (e: any) {
      this.error.set(e.message || 'An unknown error occurred during analysis.');
      this.analysisState.set('idle');
    } finally {
      this.loading.set(false);
    }
  }

  formatNumber(value: string | number): string {
    const num = Number(value);
    if (isNaN(num)) return '0';
    return new Intl.NumberFormat('en-US', {
      notation: 'compact',
      compactDisplay: 'short'
    }).format(num);
  }
}
