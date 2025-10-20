

import { Component, ChangeDetectionStrategy, input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-title-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-slate-100 dark:bg-slate-700/50 p-4 rounded-lg border border-slate-200 dark:border-slate-600 flex justify-between items-center gap-4 transition-all duration-300 hover:bg-slate-200 dark:hover:bg-slate-700 hover:border-purple-500">
      <p class="text-slate-800 dark:text-slate-200 flex-grow">{{ title() }}</p>
      <div class="flex items-center gap-2">
        <!-- Share Buttons -->
        <button (click)="share('twitter')" title="Share on Twitter" class="shrink-0 flex items-center justify-center h-8 w-8 rounded-md bg-slate-200 dark:bg-slate-600 hover:bg-sky-500 text-slate-600 dark:text-slate-300 hover:text-white transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-100 dark:focus:ring-offset-slate-800 focus:ring-sky-500">
          <svg class="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"></path></svg>
        </button>
        <button (click)="share('facebook')" title="Share on Facebook" class="shrink-0 flex items-center justify-center h-8 w-8 rounded-md bg-slate-200 dark:bg-slate-600 hover:bg-blue-600 text-slate-600 dark:text-slate-300 hover:text-white transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-100 dark:focus:ring-offset-slate-800 focus:ring-blue-600">
            <svg class="h-4 w-4" fill="currentColor" viewBox="0 0 16 16"><path d="M16 8.049c0-4.446-3.582-8.05-8-8.05C3.58 0-.002 3.603-.002 8.05c0 4.017 2.926 7.347 6.75 7.951v-5.625h-2.03V8.05H6.75V6.275c0-2.017 1.195-3.131 3.022-3.131.876 0 1.791.157 1.791.157v1.98h-1.009c-.993 0-1.303.621-1.303 1.258v1.51h2.218l-.354 2.326H9.25V16c3.824-.604 6.75-3.934 6.75-7.951z"/></svg>
        </button>
        <!-- Copy Button -->
        <button (click)="copyToClipboard()"
          [class]="'shrink-0 px-3 py-1.5 rounded-md text-sm font-medium transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-100 dark:focus:ring-offset-slate-800 ' + (copied() ? 'bg-green-500 text-white focus:ring-green-400' : 'bg-slate-200 dark:bg-slate-600 hover:bg-purple-600 text-slate-700 dark:text-slate-300 hover:text-white focus:ring-purple-500')">
          @if (copied()) {
            <span class="flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" /></svg>
              Copied!
            </span>
          } @else {
            <span class="flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
              Copy
            </span>
          }
        </button>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TitleCardComponent {
  title = input.required<string>();
  copied = signal(false);

  copyToClipboard() {
    if (!this.title()) return;
    navigator.clipboard.writeText(this.title()).then(() => {
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 2000);
    }).catch(err => console.error('Failed to copy text: ', err));
  }

  share(platform: 'twitter' | 'facebook') {
    const title = this.title();
    if (!title) return;

    const text = `Check out this YouTube title idea I generated with ViralTube:\n\n"${title}"\n\n#YouTube #ContentCreator #ViralTube`;
    const encodedText = encodeURIComponent(text);
    let shareUrl = '';

    if (platform === 'twitter') {
      shareUrl = `https://twitter.com/intent/tweet?text=${encodedText}`;
    } else if (platform === 'facebook') {
      // Facebook's sharer.php works best with a URL. Since we don't have one, we use the quote parameter.
      // The `u` parameter is required, but can be a placeholder.
      shareUrl = `https://www.facebook.com/sharer/sharer.php?u=https://aistudio.google.com&quote=${encodedText}`;
    }

    if (shareUrl) {
      window.open(shareUrl, '_blank', 'width=600,height=400,noopener,noreferrer');
    }
  }
}