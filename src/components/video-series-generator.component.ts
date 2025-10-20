import { Component, ChangeDetectionStrategy, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GeminiService, VideoSeries } from '../services/gemini.service';

@Component({
  selector: 'app-video-series-generator',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './video-series-generator.component.html',
  styleUrls: ['./video-series-generator.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VideoSeriesGeneratorComponent {
  private geminiService = inject(GeminiService);

  topic = signal('');
  videoSeries = signal<VideoSeries | null>(null);
  loading = signal(false);
  error = signal<string | null>(null);

  updateTopic(event: Event) {
    this.topic.set((event.target as HTMLInputElement).value);
  }

  async generateSeries() {
    const currentTopic = this.topic().trim();
    if (!currentTopic || this.loading()) {
      return;
    }

    this.loading.set(true);
    this.error.set(null);
    this.videoSeries.set(null);

    try {
      const series = await this.geminiService.generateVideoSeries(currentTopic);
      this.videoSeries.set(series);
    } catch (e: any) {
      this.error.set(e.message || 'An unknown error occurred.');
    } finally {
      this.loading.set(false);
    }
  }
}
