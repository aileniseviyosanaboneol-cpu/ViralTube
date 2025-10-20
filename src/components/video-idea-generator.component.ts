import { Component, ChangeDetectionStrategy, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GeminiService } from '../services/gemini.service';
import { TitleCardComponent } from './title-card.component';

@Component({
  selector: 'app-video-idea-generator',
  standalone: true,
  imports: [CommonModule, TitleCardComponent],
  templateUrl: './video-idea-generator.component.html',
  styleUrls: ['./video-idea-generator.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VideoIdeaGeneratorComponent {
  private geminiService = inject(GeminiService);

  topic = signal('');
  ideas = signal<string[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);

  updateTopic(event: Event) {
    this.topic.set((event.target as HTMLInputElement).value);
  }

  async generateIdeas() {
    const currentTopic = this.topic().trim();
    if (!currentTopic || this.loading()) {
      return;
    }

    this.loading.set(true);
    this.error.set(null);
    this.ideas.set([]);

    try {
      const names = await this.geminiService.generateVideoIdeas(currentTopic);
      this.ideas.set(names);
    } catch (e: any) {
      this.error.set(e.message || 'An unknown error occurred.');
    } finally {
      this.loading.set(false);
    }
  }
}
