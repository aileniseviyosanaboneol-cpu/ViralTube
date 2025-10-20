import { Component, ChangeDetectionStrategy, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GeminiService, ContentCalendarEntry } from '../services/gemini.service';

@Component({
  selector: 'app-content-calendar-generator',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './content-calendar-generator.component.html',
  styleUrls: ['./content-calendar-generator.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContentCalendarGeneratorComponent {
  private geminiService = inject(GeminiService);

  topic = signal('');
  calendarData = signal<ContentCalendarEntry[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);
  copied = signal<number | false>(false);

  updateTopic(event: Event) {
    this.topic.set((event.target as HTMLInputElement).value);
  }

  async generateCalendar() {
    const currentTopic = this.topic().trim();
    if (!currentTopic || this.loading()) {
      return;
    }

    this.loading.set(true);
    this.error.set(null);
    this.calendarData.set([]);

    try {
      const calendar = await this.geminiService.generateContentCalendar(currentTopic);
      this.calendarData.set(calendar);
    } catch (e: any) {
      this.error.set(e.message || 'An unknown error occurred.');
    } finally {
      this.loading.set(false);
    }
  }

  copyToClipboard(text: string, day: number) {
    if (!text) return;
    navigator.clipboard.writeText(text).then(() => {
      this.copied.set(day);
      setTimeout(() => this.copied.set(false), 2000);
    }).catch(err => console.error('Failed to copy text: ', err));
  }
}
