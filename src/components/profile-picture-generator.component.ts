import { Component, ChangeDetectionStrategy, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GeminiService } from '../services/gemini.service';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';

@Component({
  selector: 'app-profile-picture-generator',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './profile-picture-generator.component.html',
  styleUrls: ['./profile-picture-generator.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfilePictureGeneratorComponent {
  private geminiService = inject(GeminiService);
  private sanitizer = inject(DomSanitizer);

  topic = signal('');
  generatedImage = signal<string | null>(null);
  loading = signal(false);
  error = signal<string | null>(null);

  updateTopic(event: Event) {
    this.topic.set((event.target as HTMLInputElement).value);
  }

  async generatePicture() {
    const currentTopic = this.topic().trim();
    if (!currentTopic || this.loading()) {
      return;
    }

    this.loading.set(true);
    this.error.set(null);
    this.generatedImage.set(null);

    try {
      const imageBytes = await this.geminiService.generateProfilePicture(currentTopic);
      this.generatedImage.set(imageBytes);
    } catch (e: any) {
      this.error.set(e.message || 'An unknown error occurred.');
    } finally {
      this.loading.set(false);
    }
  }

  get sanitizedImageUrl(): SafeUrl | null {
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
    link.download = `${this.topic().replace(/\s+/g, '_').toLowerCase()}_profile_picture.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}
