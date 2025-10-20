import { Component, ChangeDetectionStrategy, input, output, signal, inject, effect, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GeminiService } from '../services/gemini.service';

interface ChatMessage {
  author: 'user' | 'ai';
  text: string;
}

@Component({
  selector: 'app-ai-chat',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in" (click)="close.emit()">
      <div class="bg-white dark:bg-slate-800 w-full max-w-lg h-[80vh] rounded-2xl shadow-2xl flex flex-col border border-slate-200 dark:border-slate-700 transition-colors duration-300" (click)="$event.stopPropagation()">
        
        <!-- Header -->
        <header class="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-700 transition-colors duration-300">
          <h2 class="text-xl font-bold text-slate-800 dark:text-slate-200">
            AI Assistant - <span class="text-purple-500 dark:text-purple-400">{{ topic() }}</span>
          </h2>
          <button (click)="close.emit()" class="text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white transition-colors rounded-full p-1 focus:outline-none focus:ring-2 focus:ring-purple-500">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </header>

        <!-- Messages -->
        <div #scrollContainer class="flex-grow p-4 overflow-y-auto space-y-4">
          @for (message of messages(); track $index) {
            <div class="flex" [class.justify-end]="message.author === 'user'">
              @if (message.author === 'ai') {
                <div class="max-w-xs md:max-w-md p-3 rounded-2xl bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-bl-none transition-colors duration-300">
                  <p class="text-sm whitespace-pre-wrap">{{ message.text }}</p>
                </div>
              } @else {
                <div class="max-w-xs md:max-w-md p-3 rounded-2xl bg-purple-600 text-white rounded-br-none">
                  <p class="text-sm whitespace-pre-wrap">{{ message.text }}</p>
                </div>
              }
            </div>
          }
          @if(loading()) {
            <div class="flex justify-start">
               <div class="max-w-xs md:max-w-md p-3 rounded-2xl bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-bl-none transition-colors duration-300">
                <div class="flex items-center justify-center space-x-1">
                  <span class="h-2 w-2 bg-slate-500 dark:bg-slate-400 rounded-full animate-pulse [animation-delay:-0.3s] transition-colors duration-300"></span>
                  <span class="h-2 w-2 bg-slate-500 dark:bg-slate-400 rounded-full animate-pulse [animation-delay:-0.15s] transition-colors duration-300"></span>
                  <span class="h-2 w-2 bg-slate-500 dark:bg-slate-400 rounded-full animate-pulse transition-colors duration-300"></span>
                </div>
               </div>
            </div>
          }
        </div>

        <!-- Input -->
        <footer class="p-4 border-t border-slate-200 dark:border-slate-700 transition-colors duration-300">
          <div class="flex items-center gap-3">
            <textarea 
              #inputArea
              rows="1"
              [value]="userInput()" 
              (input)="updateUserInput($event)"
              (keydown.enter)="handleKeydown($event)"
              placeholder="Ask a question..."
              class="w-full px-4 py-2 bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-md border border-slate-300 dark:border-slate-600 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all resize-none"
              [disabled]="loading()">
            </textarea>
            <button (click)="sendMessage()" [disabled]="!userInput().trim() || loading()" class="shrink-0 flex items-center justify-center h-10 w-10 bg-purple-600 text-white font-semibold rounded-full hover:bg-purple-700 disabled:bg-slate-300 dark:disabled:bg-slate-600 disabled:cursor-not-allowed transition-all">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
              </svg>
            </button>
          </div>
        </footer>
      </div>
    </div>
  `,
  styles: [`
    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    .animate-fade-in {
      animation: fadeIn 0.2s ease-out forwards;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AiChatComponent implements AfterViewInit {
  topic = input.required<'Contact' | ''>();
  close = output<void>();

  private geminiService = inject(GeminiService);

  messages = signal<ChatMessage[]>([]);
  userInput = signal('');
  loading = signal(false);

  @ViewChild('scrollContainer') private scrollContainer!: ElementRef;
  @ViewChild('inputArea') private inputArea!: ElementRef;
  
  constructor() {
    effect(() => {
      const currentTopic = this.topic();
      if (currentTopic) {
        this.initializeChat();
      }
    });

    effect(() => {
      if (this.messages()) {
        this.scrollToBottom();
      }
    });
  }

  ngAfterViewInit() {
    this.scrollToBottom();
  }

  initializeChat() {
    const greeting = "Hi there! I can answer any questions you have about this project. How can I assist you?";
    this.messages.set([{ author: 'ai', text: greeting }]);
  }

  updateUserInput(event: Event) {
    const textarea = event.target as HTMLTextAreaElement;
    this.userInput.set(textarea.value);
    // Auto-resize textarea
    textarea.style.height = 'auto';
    textarea.style.height = `${textarea.scrollHeight}px`;
  }
  
  handleKeydown(event: KeyboardEvent) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }

  async sendMessage() {
    const userMessage = this.userInput().trim();
    if (!userMessage || this.loading()) {
      return;
    }

    this.messages.update(msgs => [...msgs, { author: 'user', text: userMessage }]);
    this.userInput.set('');
    this.resetTextareaHeight();
    this.loading.set(true);

    try {
      const aiResponse = await this.geminiService.getChatResponse(this.topic(), userMessage);
      this.messages.update(msgs => [...msgs, { author: 'ai', text: aiResponse }]);
    } catch (e) {
      this.messages.update(msgs => [...msgs, { author: 'ai', text: 'Sorry, something went wrong. Please try again.' }]);
    } finally {
      this.loading.set(false);
    }
  }

  private scrollToBottom(): void {
    setTimeout(() => {
      try {
        if(this.scrollContainer) {
          this.scrollContainer.nativeElement.scrollTop = this.scrollContainer.nativeElement.scrollHeight;
        }
      } catch (err) { }
    }, 0);
  }

  private resetTextareaHeight() {
    setTimeout(() => {
       try {
        if (this.inputArea) {
          this.inputArea.nativeElement.style.height = 'auto';
        }
      } catch (err) {}
    }, 0);
  }
}
