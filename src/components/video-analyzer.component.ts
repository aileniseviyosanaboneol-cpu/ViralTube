
import { Component, ChangeDetectionStrategy, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { YouTubeService, YouTubeVideo } from '../services/youtube.service';
import { GeminiService } from '../services/gemini.service';
import { TitleCardComponent } from './title-card.component';

@Component({
  selector: 'app-video-analyzer',
  standalone: true,
  imports: [CommonModule, TitleCardComponent],
  templateUrl: './video-analyzer.component.html',
  styleUrls: ['./video-analyzer.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VideoAnalyzerComponent {
  private youtubeService = inject(YouTubeService);
  private geminiService = inject(GeminiService);

  videoUrl = signal('');
  videoDetails = signal<YouTubeVideo | null>(null);
  suggestedTitles = signal<string[]>([]);
  suggestedTags = signal<string[]>([]);
  suggestedDescription = signal('');
  
  loading = signal(false);
  error = signal<string | null>(null);
  analysisState = signal<'idle' | 'analyzing' | 'done'>('idle');
  copied = signal<'all_tags' | 'description' | false>(false);

  updateUrl(event: Event) {
    this.videoUrl.set((event.target as HTMLInputElement).value);
  }

  extractVideoId(url: string): string | null {
    if (!url) return null;
    let videoId: string | null = null;
    try {
      const urlObject = new URL(url);
      if (urlObject.hostname === 'youtu.be') {
        videoId = urlObject.pathname.slice(1);
      } else if (urlObject.hostname.includes('youtube.com')) {
        videoId = urlObject.searchParams.get('v');
      }
    } catch (e) {
      // Handle cases where the URL is not valid, e.g., just an ID
      const regex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
      const match = url.match(regex);
      if (match) {
        videoId = match[1];
      }
    }
    return videoId;
  }

  async analyzeVideo() {
    const url = this.videoUrl().trim();
    if (!url) return;
    
    const videoId = this.extractVideoId(url);
    if (!videoId) {
      this.error.set('Invalid YouTube URL. Please provide a valid video URL.');
      return;
    }

    this.loading.set(true);
    this.error.set(null);
    this.videoDetails.set(null);
    this.suggestedTitles.set([]);
    this.suggestedTags.set([]);
    this.suggestedDescription.set('');
    this.analysisState.set('analyzing');

    try {
      const details = await this.youtubeService.getVideoDetails(videoId);
      if (!details) {
        throw new Error('Video not found or could not be accessed.');
      }
      this.videoDetails.set(details);

      // Now, get suggestions from Gemini
      const topic = details.snippet.title; // Use title as topic
      const [titles, tags, description] = await Promise.all([
        this.geminiService.generateTitles(topic),
        this.geminiService.generateTags(topic),
        this.geminiService.generateDescription(topic)
      ]);
      
      this.suggestedTitles.set(titles);
      this.suggestedTags.set(tags);
      this.suggestedDescription.set(description);
      this.analysisState.set('done');

    } catch (e: any) {
      this.error.set(e.message || 'An unknown error occurred during analysis.');
      this.analysisState.set('idle');
    } finally {
      this.loading.set(false);
    }
  }
  
  copyToClipboard(text: string, type: 'all_tags' | 'description') {
    if (!text) return;
    navigator.clipboard.writeText(text).then(() => {
      this.copied.set(type);
      setTimeout(() => this.copied.set(false), 2000);
    }).catch(err => console.error('Failed to copy text: ', err));
  }

  shareSuggestions(platform: 'twitter' | 'facebook', type: 'tags' | 'description') {
    const topic = this.videoDetails()?.snippet.title;
    if (!topic) return;
    let text = '';

    if (type === 'tags') {
        const tags = this.suggestedTags().slice(0, 5).map(t => `#${t.replace(/\s+/g, '')}`).join(' ');
        text = `Here are some great tag ideas for a video like "${topic}", from ViralTube:\n\n${tags}\n\n#YouTube #ContentCreator`;
    } else { // description
        const fullDesc = this.suggestedDescription();
        const shortDesc = fullDesc.length > 180 ? `${fullDesc.substring(0, 180)}...` : fullDesc;
        text = `I got an awesome description suggestion for my video on "${topic}" from ViralTube:\n\n"${platform === 'twitter' ? shortDesc : fullDesc}"\n\n#ViralTube #YouTubeSEO`;
    }

    const encodedText = encodeURIComponent(text);
    let shareUrl = '';

    if (platform === 'twitter') {
      shareUrl = `https://twitter.com/intent/tweet?text=${encodedText}`;
    } else if (platform === 'facebook') {
      shareUrl = `https://www.facebook.com/sharer/sharer.php?u=https://aistudio.google.com&quote=${encodedText}`;
    }

    if (shareUrl) {
      window.open(shareUrl, '_blank', 'width=600,height=400,noopener,noreferrer');
    }
  }

  formatNumber(value: string | number): string {
    const num = Number(value);
    if (isNaN(num)) return '0';
    return new Intl.NumberFormat('en-US', {
      notation: 'compact',
      compactDisplay: 'short'
    }).format(num);
  }
}
