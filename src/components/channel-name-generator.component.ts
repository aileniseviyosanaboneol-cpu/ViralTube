import { Component, ChangeDetectionStrategy, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GeminiService } from '../services/gemini.service';
import { TitleCardComponent } from './title-card.component';

@Component({
  selector: 'app-channel-name-generator',
  standalone: true,
  imports: [CommonModule, TitleCardComponent],
  templateUrl: './channel-name-generator.component.html',
  styleUrls: ['./channel-name-generator.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChannelNameGeneratorComponent {
  private geminiService = inject(GeminiService);

  topic = signal('');
  channelNames = signal<string[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);

  updateTopic(event: Event) {
    this.topic.set((event.target as HTMLInputElement).value);
  }

  async generateNames() {
    const currentTopic = this.topic().trim();
    if (!currentTopic || this.loading()) {
      return;
    }

    this.loading.set(true);
    this.error.set(null);
    this.channelNames.set([]);

    try {
      const names = await this.geminiService.generateChannelNames(currentTopic);
      this.channelNames.set(names);
    } catch (e: any) {
      this.error.set(e.message || 'An unknown error occurred.');
    } finally {
      this.loading.set(false);
    }
  }
}
