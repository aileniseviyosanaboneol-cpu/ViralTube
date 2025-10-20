import { Injectable, signal } from '@angular/core';

const YOUTUBE_API_KEY = 'viraltube_youtube_api_key';
const GOOGLE_CLIENT_ID = 'viraltube_google_client_id';

@Injectable({
  providedIn: 'root',
})
export class SettingsService {
  youtubeApiKey = signal<string | null>(null);
  googleClientId = signal<string | null>(null);

  constructor() {
    this.loadYouTubeApiKey();
    this.loadGoogleClientId();
  }

  loadYouTubeApiKey() {
    try {
      const key = localStorage.getItem(YOUTUBE_API_KEY);
      this.youtubeApiKey.set(key);
    } catch (e) {
      console.error('Failed to load YouTube API key from localStorage', e);
    }
  }

  setYouTubeApiKey(key: string) {
    try {
      localStorage.setItem(YOUTUBE_API_KEY, key);
      this.youtubeApiKey.set(key);
    } catch (e) {
      console.error('Failed to save YouTube API key to localStorage', e);
    }
  }

  clearYouTubeApiKey() {
    try {
      localStorage.removeItem(YOUTUBE_API_KEY);
      this.youtubeApiKey.set(null);
    } catch (e) {
      console.error('Failed to remove YouTube API key from localStorage', e);
    }
  }

  loadGoogleClientId() {
    try {
      const key = localStorage.getItem(GOOGLE_CLIENT_ID);
      this.googleClientId.set(key);
    } catch (e) {
      console.error('Failed to load Google Client ID from localStorage', e);
    }
  }

  setGoogleClientId(key: string) {
    try {
      localStorage.setItem(GOOGLE_CLIENT_ID, key);
      this.googleClientId.set(key);
    } catch (e) {
      console.error('Failed to save Google Client ID to localStorage', e);
    }
  }

  clearGoogleClientId() {
    try {
      localStorage.removeItem(GOOGLE_CLIENT_ID);
      this.googleClientId.set(null);
    } catch (e) {
      console.error('Failed to remove Google Client ID from localStorage', e);
    }
  }
}