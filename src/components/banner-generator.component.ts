import { Component, ChangeDetectionStrategy, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GeminiService } from '../services/gemini.service';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';

@Component({
  selector: 'app-banner-generator',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="p-4 md:p-8 space-y-6">
      <!-- Header -->
      <div class="text-center">
        <h2 class="text-3xl font-bold text-slate-800 dark:text-slate-100 tracking-tight">Channel Banner Generator</h2>
        <p class="mt-2 text-lg text-slate-600 dark:text-slate-400">Create a professional YouTube banner in seconds.</p>
      </div>

      <!-- Input Form -->
      <div class="max-w-xl mx-auto">
        <div class="flex flex-col sm:flex-row items-center gap-3 p-2 bg-white dark:bg-slate-800/50 rounded-lg shadow-md border border-slate-200 dark:border-slate-700">
          <input 
            type="text" 
            [value]="topic()"
            (input)="updateTopic($event)"
            (keydown.enter)="generateBanner()"
            placeholder="e.g., 'Retro Gaming Reviews', 'Minimalist Cooking'" 
            class="flex-grow w-full px-4 py-2 bg-transparent text-slate-800 dark:text-slate-200 border-none focus:outline-none focus:ring-0"
            [disabled]="loading()">
          <button 
            (click)="generateBanner()" 
            [disabled]="!topic().trim() || loading()"
            class="w-full sm:w-auto shrink-0 px-6 py-2.5 bg-purple-600 text-white font-semibold rounded-md hover:bg-purple-700 disabled:bg-slate-300 dark:disabled:bg-slate-600 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2">
            @if(loading()) {
              <svg class="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
              <span>Generating...</span>
            } @else {
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clip-rule="evenodd" /></svg>
              <span>Generate Banner</span>
            }
          </button>
        </div>
      </div>

      <!-- Result Display -->
      <div class="max-w-4xl mx-auto pt-6">
        @if (error()) {
          <div class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg text-center" role="alert">
            <strong class="font-bold">Oops!</strong>
            <span class="block sm:inline">{{ error() }}</span>
          </div>
        }
        
        @if (loading()) {
          <div class="aspect-[16/9] w-full bg-slate-200 dark:bg-slate-700 rounded-lg flex items-center justify-center animate-pulse">
            <p class="text-slate-500 dark:text-slate-400">Creating your masterpiece...</p>
          </div>
        }

        @if (generatedImage()) {
          <div class="space-y-4">
            <div class="group relative overflow-hidden rounded-lg shadow-lg border border-slate-200 dark:border-slate-700">
                <img [src]="sanitizedImageUrl()" alt="Generated Banner" class="w-full h-auto aspect-[16/9] object-cover transition-transform duration-300 group-hover:scale-105" />
            </div>
            <div class="flex justify-center">
              <button (click)="downloadImage()" class="px-6 py-2.5 bg-green-600 text-white font-semibold rounded-md hover:bg-green-700 transition-all flex items-center justify-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clip-rule="evenodd" /></svg>
                <span>Download</span>
              </button>
            </div>
          </div>
        }
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BannerGeneratorComponent {
  private geminiService = inject(GeminiService);
  private sanitizer = inject(DomSanitizer);

  topic = signal('');
  generatedImage = signal<string | null>(null);
  loading = signal(false);
  error = signal<string | null>(null);

  updateTopic(event: Event) {
    this.topic.set((event.target as HTMLInputElement).value);
  }

  async generateBanner() {
    const currentTopic = this.topic().trim();
    if (!currentTopic || this.loading()) {
      return;
    }

    this.loading.set(true);
    this.error.set(null);
    this.generatedImage.set(null);

    try {
      const imageBytes = await this.geminiService.generateBanner(currentTopic);
      this.generatedImage.set(imageBytes);
    } catch (e: any) {
      this.error.set(e.message || 'An unknown error occurred while generating the banner.');
    } finally {
      this.loading.set(false);
    }
  }

  sanitizedImageUrl(): SafeUrl | null {
    const image = this.generatedImage();
    if (image) {
      return this.sanitizer.bypassSecurityTrustUrl(`data:image/png;base64,${image}`);
    }
    return null;
  }

  downloadImage() {
    const image = this.generatedImage();
    if (!image) return;

    const link = document.createElement('a');
    link.href = `data:image/png;base64,${image}`;
    link.download = `${this.topic().replace(/\s+/g, '_').toLowerCase()}_banner.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}
