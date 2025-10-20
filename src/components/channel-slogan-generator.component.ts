import { Component, ChangeDetectionStrategy, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GeminiService } from '../services/gemini.service';
import { TitleCardComponent } from './title-card.component';

@Component({
  selector: 'app-channel-slogan-generator',
  standalone: true,
  imports: [CommonModule, TitleCardComponent],
  templateUrl: './channel-slogan-generator.component.html',
  styleUrls: ['./channel-slogan-generator.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChannelSloganGeneratorComponent {
  private geminiService = inject(GeminiService);

  topic = signal('');
  slogans = signal<string[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);

  updateTopic(event: Event) {
    this.topic.set((event.target as HTMLInputElement).value);
  }

  async generateSlogans() {
    const currentTopic = this.topic().trim();
    if (!currentTopic || this.loading()) {
      return;
    }

    this.loading.set(true);
    this.error.set(null);
    this.slogans.set([]);

    try {
      const result = await this.geminiService.generateChannelSlogans(currentTopic);
      this.slogans.set(result);
    } catch (e: any) {
      this.error.set(e.message || 'An unknown error occurred.');
    } finally {
      this.loading.set(false);
    }
  }
}
