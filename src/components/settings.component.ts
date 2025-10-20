import { Component, ChangeDetectionStrategy, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SettingsService } from '../services/settings.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsComponent {
  settingsService = inject(SettingsService);
  apiKeyInput = signal('');
  saveStatus = signal<'idle' | 'saved'>('idle');
  googleClientIdInput = signal('');
  googleSaveStatus = signal<'idle' | 'saved'>('idle');

  constructor() {
    this.apiKeyInput.set(this.settingsService.youtubeApiKey() ?? '');
    this.googleClientIdInput.set(this.settingsService.googleClientId() ?? '');
  }

  updateKeyInput(event: Event) {
    this.apiKeyInput.set((event.target as HTMLInputElement).value);
  }

  saveApiKey() {
    const key = this.apiKeyInput().trim();
    this.settingsService.setYouTubeApiKey(key);
    this.saveStatus.set('saved');
    setTimeout(() => this.saveStatus.set('idle'), 2000);
  }

  updateGoogleClientIdInput(event: Event) {
    this.googleClientIdInput.set((event.target as HTMLInputElement).value);
  }

  saveGoogleClientId() {
    const key = this.googleClientIdInput().trim();
    this.settingsService.setGoogleClientId(key);
    this.googleSaveStatus.set('saved');
    setTimeout(() => this.googleSaveStatus.set('idle'), 2000);
  }
}