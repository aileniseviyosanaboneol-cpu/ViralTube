import { Component, ChangeDetectionStrategy, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from './services/auth.service';

// Import all the tool components
import { VideoAnalyzerComponent } from './components/video-analyzer.component';
import { ShortsAnalyzerComponent } from './components/shorts-analyzer.component';
import { ChannelAnalyzerComponent } from './components/channel-analyzer.component';
import { ChannelNameGeneratorComponent } from './components/channel-name-generator.component';
import { VideoIdeaGeneratorComponent } from './components/video-idea-generator.component';
import { ProfilePictureGeneratorComponent } from './components/profile-picture-generator.component';
import { BannerGeneratorComponent } from './components/banner-generator.component';
import { WatermarkGeneratorComponent } from './components/watermark-generator.component';
import { ContentCalendarGeneratorComponent } from './components/content-calendar-generator.component';
import { CommunityPollGeneratorComponent } from './components/community-poll-generator.component';
import { SettingsComponent } from './components/settings.component';
import { AiChatComponent } from './components/ai-chat.component';
import { VideoSeriesGeneratorComponent } from './components/video-series-generator.component';
import { ChannelSloganGeneratorComponent } from './components/channel-slogan-generator.component';

type Tool = 'video-analyzer' | 'shorts-analyzer' | 'channel-analyzer' | 'channel-name' | 'video-idea' | 'profile-picture' | 'banner' | 'watermark' | 'content-calendar' | 'community-poll' | 'video-series' | 'channel-slogan' | 'settings';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    VideoAnalyzerComponent,
    ShortsAnalyzerComponent,
    ChannelAnalyzerComponent,
    ChannelNameGeneratorComponent,
    VideoIdeaGeneratorComponent,
    ProfilePictureGeneratorComponent,
    BannerGeneratorComponent,
    WatermarkGeneratorComponent,
    ContentCalendarGeneratorComponent,
    CommunityPollGeneratorComponent,
    VideoSeriesGeneratorComponent,
    ChannelSloganGeneratorComponent,
    SettingsComponent,
    AiChatComponent,
  ],
  template: `
    <div class="h-screen w-full bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 flex transition-colors duration-300">
      
      <!-- AI Chat Modal -->
      @if (isChatOpen()) {
        <app-ai-chat topic="Contact" (close)="isChatOpen.set(false)"></app-ai-chat>
      }

      <!-- Sidebar -->
      <aside 
        [class]="'fixed inset-y-0 left-0 z-40 w-64 bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 ' + (sidebarOpen() ? 'translate-x-0' : '-translate-x-full')">
        <div class="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-700">
          <h1 class="text-2xl font-bold text-purple-600 dark:text-purple-400">ViralTube</h1>
          <button (click)="sidebarOpen.set(false)" class="md:hidden text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        
        <nav class="mt-4 flex flex-col justify-between h-[calc(100%-150px)] px-2">
          <ul class="space-y-1 overflow-y-auto">
            @for(tool of tools; track tool.id) {
              <li>
                <a href="#" (click)="$event.preventDefault(); setActiveTool(tool.id)" 
                  [class]="'flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ' + (activeTool() === tool.id ? 'bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300' : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700')">
                  <svg class="h-5 w-5" viewBox="0 0 24 24" fill="currentColor"><path [attr.d]="tool.icon"></path></svg>
                  <span>{{ tool.name }}</span>
                </a>
              </li>
            }
          </ul>
          
          <ul class="space-y-1 border-t border-slate-200 dark:border-slate-700 pt-2">
            <li>
              <a href="#" (click)="$event.preventDefault(); isChatOpen.set(true)" class="flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M18 10c0 3.866-3.582 7-8 7a8.841 8.841 0 01-4.083-.98L2 17l1.083-3.083A7.002 7.002 0 012 10c0-3.866 3.582-7 8-7s8 3.134 8 7zM4.75 12.375a.75.75 0 000 1.5h.01a.75.75 0 000-1.5H4.75zM8 12.375a.75.75 0 000 1.5h.01a.75.75 0 000-1.5H8zm3.25.75a.75.75 0 001.5 0h-.01a.75.75 0 00-1.5 0h.01z" clip-rule="evenodd" /></svg>
                <span>Contact AI</span>
              </a>
            </li>
            <li>
              <a href="#" (click)="$event.preventDefault(); setActiveTool('settings')" 
                [class]="'flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ' + (activeTool() === 'settings' ? 'bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300' : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700')">
                <svg class="h-5 w-5" viewBox="0 0 24 24" fill="currentColor"><path d="M19.43 12.98c.04-.32.07-.64.07-.98s-.03-.66-.07-.98l2.11-1.65c.19-.15.24-.42.12-.64l-2-3.46c-.12-.22-.39-.3-.61-.22l-2.49 1c-.52-.4-1.08-.73-1.69-.98l-.38-2.65C14.46 2.18 14.25 2 14 2h-4c-.25 0-.46.18-.49.42l-.38 2.65c-.61.25-1.17.59-1.69-.98l-2.49-1c-.23-.09-.49 0-.61.22l-2 3.46c-.13.22-.07.49.12.64l2.11 1.65c-.04.32-.07.65-.07.98s.03.66.07.98l-2.11 1.65c-.19.15-.24.42-.12.64l2 3.46c.12.22.39.3.61.22l2.49-1c.52.4 1.08.73 1.69.98l.38 2.65c.03.24.24.42.49.42h4c.25 0 .46-.18.49-.42l.38-2.65c.61-.25 1.17-.59 1.69-.98l2.49 1c.23.09.49 0 .61-.22l2-3.46c.12-.22.07-.49-.12-.64l-2.11-1.65zM12 15.5c-1.93 0-3.5-1.57-3.5-3.5s1.57-3.5 3.5-3.5 3.5 1.57 3.5 3.5-1.57 3.5-3.5 3.5z"></path></svg>
                <span>Settings</span>
              </a>
            </li>
          </ul>
        </nav>
      </aside>

      <!-- Main Content -->
      <div class="flex-1 flex flex-col overflow-hidden">
        <!-- Header -->
        <header class="flex items-center justify-between p-4 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 shadow-sm">
          <button (click)="sidebarOpen.set(true)" class="md:hidden text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" /></svg>
          </button>
          <div class="flex-1"></div>
          
          @if (currentUser(); as user) {
            <div class="flex items-center gap-3">
              <img [src]="user.picture" alt="User" class="h-8 w-8 rounded-full">
              <span class="text-sm font-medium hidden sm:inline">{{ user.name }}</span>
              <button (click)="signOut()" title="Sign Out" class="text-slate-500 hover:text-red-500 dark:text-slate-400 dark:hover:text-red-400 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
              </button>
            </div>
          } @else {
            <div id="googleBtn"></div>
          }
        </header>

        <!-- Content Area -->
        <main class="flex-1 overflow-y-auto">
          @switch (activeTool()) {
            @case ('video-analyzer') { <app-video-analyzer></app-video-analyzer> }
            @case ('shorts-analyzer') { <app-shorts-analyzer></app-shorts-analyzer> }
            @case ('channel-analyzer') { <app-channel-analyzer></app-channel-analyzer> }
            @case ('channel-name') { <app-channel-name-generator></app-channel-name-generator> }
            @case ('video-idea') { <app-video-idea-generator></app-video-idea-generator> }
            @case ('profile-picture') { <app-profile-picture-generator></app-profile-picture-generator> }
            @case ('banner') { <app-banner-generator></app-banner-generator> }
            @case ('watermark') { <app-watermark-generator></app-watermark-generator> }
            @case ('content-calendar') { <app-content-calendar-generator></app-content-calendar-generator> }
            @case ('community-poll') { <app-community-poll-generator></app-community-poll-generator> }
            @case ('video-series') { <app-video-series-generator></app-video-series-generator> }
            @case ('channel-slogan') { <app-channel-slogan-generator></app-channel-slogan-generator> }
            @case ('settings') { <app-settings></app-settings> }
          }
        </main>
      </div>
    </div>
  `,
  styles: [`
    /* Custom scrollbar for webkit browsers */
    :host ::ng-deep ::-webkit-scrollbar {
      width: 8px;
      height: 8px;
    }

    :host ::ng-deep ::-webkit-scrollbar-track {
      background: transparent;
    }

    :host ::ng-deep ::-webkit-scrollbar-thumb {
      background-color: #a7a7a7;
      border-radius: 20px;
      border: 2px solid transparent;
      background-clip: content-box;
    }

    :host ::ng-deep ::-webkit-scrollbar-thumb:hover {
      background-color: #8f8f8f;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  authService = inject(AuthService);
  
  activeTool = signal<Tool>('video-analyzer');
  sidebarOpen = signal(false);
  isChatOpen = signal(false);

  currentUser = this.authService.currentUser;

  tools = [
    { id: 'video-analyzer' as Tool, name: 'Video Analyzer', icon: 'M15.5 14h-.79l-.28-.27A6.471 6.471 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z' },
    { id: 'shorts-analyzer' as Tool, name: 'Shorts Analyzer', icon: 'M10 18h4v-2h-4v2zM3 6v12h18V6H3zm16 10H5V8h14v8z' },
    { id: 'channel-analyzer' as Tool, name: 'Channel Analyzer', icon: 'M10 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z' },
    { id: 'channel-name' as Tool, name: 'Channel Name Gen', icon: 'M20 6h-8l-2-2H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm0 12H4V6h5.17l2 2H20v10z' },
    { id: 'video-idea' as Tool, name: 'Video Idea Gen', icon: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14.5v-9l6 4.5-6 4.5z' },
    { id: 'video-series' as Tool, name: 'Video Series Gen', icon: 'M4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6zm16-4H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-3 9h-2.5v2.5h-1V11H11v-1h2.5V7.5h1V10H17v1z' },
    { id: 'channel-slogan' as Tool, name: 'Slogan Generator', icon: 'M15 15H3v2h12v-2zm0-8H3v2h12V7zM3 13h18v-2H3v2zm0-8v2h18V5H3z' },
    { id: 'profile-picture' as Tool, name: 'Profile Picture Gen', icon: 'M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z' },
    { id: 'banner' as Tool, name: 'Banner Gen', icon: 'M21 3H3c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 14H3V5h18v12zm-2-9H5V6h14v2z' },
    { id: 'watermark' as Tool, name: 'Watermark Gen', icon: 'M3 17h18v2H3v-2zm0-7h18v5H3v-5zm0-4h18v2H3V6z' },
    { id: 'content-calendar' as Tool, name: 'Content Calendar', icon: 'M17 12h-5v5h5v-5zM16 1v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2h-1V1h-2zm3 18H5V8h14v11z' },
    { id: 'community-poll' as Tool, name: 'Community Poll Gen', icon: 'M11 7h2v2h-2zm0 4h2v6h-2zm1-9C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z' },
  ];
  
  setActiveTool(tool: Tool) {
    this.activeTool.set(tool);
    this.sidebarOpen.set(false);
  }

  signOut() {
    this.authService.signOut();
  }
}