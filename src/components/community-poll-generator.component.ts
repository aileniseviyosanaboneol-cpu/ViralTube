import { Component, ChangeDetectionStrategy, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GeminiService, CommunityPoll } from '../services/gemini.service';

@Component({
  selector: 'app-community-poll-generator',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="p-4 md:p-8 space-y-6">
      <!-- Header -->
      <div class="text-center">
        <h2 class="text-3xl font-bold text-slate-800 dark:text-slate-100 tracking-tight">Community Poll Generator</h2>
        <p class="mt-2 text-lg text-slate-600 dark:text-slate-400">Create engaging polls to interact with your audience.</p>
      </div>

      <!-- Input Form -->
      <div class="max-w-xl mx-auto">
        <div class="flex flex-col sm:flex-row items-center gap-3 p-2 bg-white dark:bg-slate-800/50 rounded-lg shadow-md border border-slate-200 dark:border-slate-700">
          <input 
            type="text" 
            [value]="topic()"
            (input)="updateTopic($event)"
            (keydown.enter)="generatePoll()"
            placeholder="e.g., 'Next video topic', 'Favorite gaming console'" 
            class="flex-grow w-full px-4 py-2 bg-transparent text-slate-800 dark:text-slate-200 border-none focus:outline-none focus:ring-0"
            [disabled]="loading()">
          <button 
            (click)="generatePoll()" 
            [disabled]="!topic().trim() || loading()"
            class="w-full sm:w-auto shrink-0 px-6 py-2.5 bg-purple-600 text-white font-semibold rounded-md hover:bg-purple-700 disabled:bg-slate-300 dark:disabled:bg-slate-600 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2">
            @if(loading()) {
              <svg class="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
              <span>Generating...</span>
            } @else {
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.83V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z" clip-rule="evenodd" /></svg>
              <span>Generate Poll</span>
            }
          </button>
        </div>
      </div>

      <!-- Result Display -->
      <div class="max-w-xl mx-auto pt-6">
        @if (error()) {
          <div class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg text-center" role="alert">
            <strong class="font-bold">Oops!</strong>
            <span class="block sm:inline">{{ error() }}</span>
          </div>
        }
        
        @if (loading() && !poll()) {
          <div class="w-full bg-slate-200 dark:bg-slate-700 rounded-lg p-6 space-y-4 animate-pulse">
              <div class="h-6 bg-slate-300 dark:bg-slate-600 rounded w-3/4"></div>
              <div class="h-4 bg-slate-300 dark:bg-slate-600 rounded w-full"></div>
              <div class="h-4 bg-slate-300 dark:bg-slate-600 rounded w-5/6"></div>
              <div class="h-4 bg-slate-300 dark:bg-slate-600 rounded w-2/3"></div>
          </div>
        }

        @if (poll(); as currentPoll) {
          <div class="bg-white dark:bg-slate-800/50 rounded-lg shadow-md border border-slate-200 dark:border-slate-700 p-6 space-y-4">
              <div class="flex justify-between items-start gap-4">
                <h3 class="text-lg font-semibold text-slate-800 dark:text-slate-100">{{ currentPoll.question }}</h3>
                <button (click)="copyToClipboard(currentPoll)"
                    [class]="'shrink-0 px-3 py-1.5 rounded-md text-sm font-medium transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-100 dark:focus:ring-offset-slate-800 ' + (copied() ? 'bg-green-500 text-white focus:ring-green-400' : 'bg-slate-200 dark:bg-slate-600 hover:bg-purple-600 text-slate-700 dark:text-slate-300 hover:text-white focus:ring-purple-500')">
                    @if(copied()){
                      <span class="flex items-center gap-1.5">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" /></svg>
                        Copied!
                      </span>
                    } @else {
                      <span class="flex items-center gap-1.5">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                        Copy Poll
                      </span>
                    }
                </button>
              </div>
              <ul class="space-y-2">
                @for(option of currentPoll.options; track option) {
                  <li class="p-3 bg-slate-100 dark:bg-slate-700 rounded-md text-slate-700 dark:text-slate-300">{{ option }}</li>
                }
              </ul>
          </div>
        }
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CommunityPollGeneratorComponent {
  private geminiService = inject(GeminiService);

  topic = signal('');
  poll = signal<CommunityPoll | null>(null);
  loading = signal(false);
  error = signal<string | null>(null);
  copied = signal(false);

  updateTopic(event: Event) {
    this.topic.set((event.target as HTMLInputElement).value);
  }

  async generatePoll() {
    const currentTopic = this.topic().trim();
    if (!currentTopic || this.loading()) {
      return;
    }

    this.loading.set(true);
    this.error.set(null);
    this.poll.set(null);

    try {
      const result = await this.geminiService.generateCommunityPoll(currentTopic);
      this.poll.set(result);
    } catch (e: any) {
      this.error.set(e.message || 'An unknown error occurred while generating the poll.');
    } finally {
      this.loading.set(false);
    }
  }

  copyToClipboard(poll: CommunityPoll) {
    if (!poll) return;
    const textToCopy = `Poll Question:\n${poll.question}\n\nOptions:\n${poll.options.join('\n')}`;
    navigator.clipboard.writeText(textToCopy).then(() => {
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 2000);
    }).catch(err => console.error('Failed to copy text: ', err));
  }
}
