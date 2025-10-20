import { Injectable } from '@angular/core';
import { GoogleGenAI, Type } from '@google/genai';
import { YouTubeChannel, YouTubePlaylistItem } from './youtube.service';

export interface ChannelAnalysis {
  channelName: string;
  summary: string;
  contentPillars: string[];
  targetAudience: string;
  toneAndStyle: string;
  videoSuggestions: { title: string; description: string }[];
}

export interface ContentCalendarEntry {
    day: number;
    platform: string;
    videoTitle: string;
    description: string;
    tags: string[];
}

export interface CommunityPoll {
  question: string;
  options: string[];
}

export interface VideoSeries {
  seriesTitle: string;
  seriesDescription: string;
  videos: {
    part: number;
    title: string;
    description: string;
  }[];
}

@Injectable({
  providedIn: 'root',
})
export class GeminiService {
  private ai: GoogleGenAI;
  private readonly model = 'gemini-2.5-flash';
  private readonly imageModel = 'imagen-3.0-generate-002';

  constructor() {
    if (!process.env.API_KEY) {
      throw new Error('API_KEY environment variable not set');
    }
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  private async generateText(prompt: string): Promise<string> {
    try {
      const response = await this.ai.models.generateContent({
        model: this.model,
        contents: prompt,
      });
      return response.text;
    } catch (error) {
      console.error('Error generating text:', error);
      throw new Error('Failed to generate response from AI.');
    }
  }

  private async generateJson<T>(prompt: string, responseSchema: any): Promise<T> {
    try {
        const response = await this.ai.models.generateContent({
            model: this.model,
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema,
            },
        });

        // The response text is a JSON string, sometimes with markdown backticks
        const cleanedJson = response.text.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(cleanedJson) as T;
    } catch (error) {
        console.error('Error generating JSON:', error);
        throw new Error('Failed to generate structured response from AI.');
    }
  }
  
  // Method for simple array of strings
  private async generateStringList(prompt: string): Promise<string[]> {
      const schema = {
        type: Type.OBJECT,
        properties: {
            items: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
            }
        },
        required: ['items']
      };
      
      const result = await this.generateJson<{ items: string[] }>(prompt, schema);
      return result.items || [];
  }

  // Chat
  async getChatResponse(topic: string, message: string): Promise<string> {
    const prompt = `You are a helpful AI assistant specializing in YouTube content creation. The user is asking about a project related to "${topic}". Their question is: "${message}". Provide a concise and helpful answer.`;
    return this.generateText(prompt);
  }

  // Video Analyzer
  generateTitles(topic: string): Promise<string[]> {
    const prompt = `Generate 5 viral, click-worthy YouTube video titles about "${topic}". Focus on curiosity, urgency, and high engagement. Return them as a JSON object with a key "items" containing an array of strings.`;
    return this.generateStringList(prompt);
  }

  generateTags(topic: string): Promise<string[]> {
    const prompt = `Generate 15 relevant SEO-optimized YouTube tags for a video about "${topic}". Include a mix of specific and broad tags. Return them as a JSON object with a key "items" containing an array of strings.`;
    return this.generateStringList(prompt);
  }

  generateDescription(topic: string): Promise<string> {
    const prompt = `Write a compelling, SEO-optimized YouTube video description for a video about "${topic}". Include a strong hook, key points, relevant links (as placeholders), and a call to action. Use emojis to make it engaging. The description should be around 200-300 words.`;
    return this.generateText(prompt);
  }

  // Shorts Analyzer
  generateShortsTitles(topic: string): Promise<string[]> {
    const prompt = `Generate 5 short, punchy, and highly engaging YouTube Shorts titles for a video about "${topic}". The titles must be under 40 characters. Return them as a JSON object with a key "items" containing an array of strings.`;
    return this.generateStringList(prompt);
  }

  generateShortsTags(topic: string): Promise<string[]> {
    const prompt = `Generate 10 relevant YouTube Shorts tags for a video about "${topic}". Include #shorts and other trending relevant tags. Return them as a JSON object with a key "items" containing an array of strings.`;
    return this.generateStringList(prompt);
  }

  generateShortsDescription(topic: string): Promise<string> {
    const prompt = `Write a very short and concise description (1-2 sentences) for a YouTube Short about "${topic}". Include relevant hashtags.`;
    return this.generateText(prompt);
  }

  // Channel Name Generator
  generateChannelNames(topic: string): Promise<string[]> {
    const prompt = `Generate 10 creative and brandable YouTube channel names related to "${topic}". The names should be easy to remember and spell. Return them as a JSON object with a key "items" containing an array of strings.`;
    return this.generateStringList(prompt);
  }
  
  // Video Idea Generator
  generateVideoIdeas(topic: string): Promise<string[]> {
    const prompt = `Generate 10 fresh and engaging YouTube video ideas for a channel focused on "${topic}". For each idea, provide a potential title. Return them as a JSON object with a key "items" containing an array of strings.`;
    return this.generateStringList(prompt);
  }

  // Profile Picture Generator
  async generateProfilePicture(topic: string): Promise<string> {
    const prompt = `Create a simple, modern, flat-style logo for a YouTube channel about "${topic}". It should be easily recognizable as a small icon. White background.`;
    const response = await this.ai.models.generateImages({
      model: this.imageModel,
      prompt: prompt,
      config: {
        numberOfImages: 1,
        outputMimeType: 'image/png',
        aspectRatio: '1:1',
      },
    });
    return response.generatedImages[0].image.imageBytes;
  }

  // Banner Generator
  async generateBanner(topic: string): Promise<string> {
    const prompt = `Design a clean, professional YouTube channel banner for a channel about "${topic}". Include the channel topic prominently. Use modern design elements. Ensure the main elements are centered to be visible on all devices.`;
     const response = await this.ai.models.generateImages({
      model: this.imageModel,
      prompt: prompt,
      config: {
        numberOfImages: 1,
        outputMimeType: 'image/png',
        aspectRatio: '16:9',
      },
    });
    return response.generatedImages[0].image.imageBytes;
  }
  
  // Watermark Generator
  async generateWatermark(topic: string): Promise<string> {
    const prompt = `Create a minimalist, single-color icon representing "${topic}" to be used as a video watermark. It should be simple, bold, and clear on a transparent background.`;
     const response = await this.ai.models.generateImages({
      model: this.imageModel,
      prompt: prompt,
      config: {
        numberOfImages: 1,
        outputMimeType: 'image/png',
        aspectRatio: '1:1',
      },
    });
    return response.generatedImages[0].image.imageBytes;
  }
  
  // Content Calendar
  async generateContentCalendar(topic: string): Promise<ContentCalendarEntry[]> {
    const prompt = `Create a 7-day content calendar for a YouTube channel about "${topic}". For each day, provide the platform (e.g., YouTube Video, YouTube Short, Community Post), a video title or post idea, a short description, and 3-5 relevant tags.`;
    const schema = {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            day: { type: Type.INTEGER },
            platform: { type: Type.STRING },
            videoTitle: { type: Type.STRING },
            description: { type: Type.STRING },
            tags: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ['day', 'platform', 'videoTitle', 'description', 'tags']
        }
    };
    return this.generateJson<ContentCalendarEntry[]>(prompt, schema);
  }

  // Community Poll
  async generateCommunityPoll(topic: string): Promise<CommunityPoll> {
    const prompt = `Generate an engaging community poll question with 4 distinct options for a YouTube channel focused on "${topic}".`;
    const schema = {
        type: Type.OBJECT,
        properties: {
            question: { type: Type.STRING },
            options: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ['question', 'options']
    };
    return this.generateJson<CommunityPoll>(prompt, schema);
  }

  // Channel Analyzer
  async generateChannelAnalysis(channel: YouTubeChannel, videos: YouTubePlaylistItem[]): Promise<ChannelAnalysis> {
    const videoTitles = videos.map(v => v.snippet.title).join(', ');
    const prompt = `Analyze the following YouTube channel and its latest videos to provide a strategic analysis.
    
    Channel Name: ${channel.snippet.title}
    Channel Description: ${channel.snippet.description}
    Latest Video Titles: ${videoTitles}

    Based on this data, provide:
    1. A concise summary of the channel's niche.
    2. The main content pillars (3-4 key themes).
    3. The likely target audience.
    4. The overall tone and style.
    5. 3 new video suggestions that align with the channel's content, including a title and a brief description for each.
    `;
    
    const schema = {
        type: Type.OBJECT,
        properties: {
            channelName: { type: Type.STRING },
            summary: { type: Type.STRING },
            contentPillars: { type: Type.ARRAY, items: { type: Type.STRING } },
            targetAudience: { type: Type.STRING },
            toneAndStyle: { type: Type.STRING },
            videoSuggestions: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        title: { type: Type.STRING },
                        description: { type: Type.STRING }
                    },
                    required: ['title', 'description']
                }
            }
        },
        required: ['channelName', 'summary', 'contentPillars', 'targetAudience', 'toneAndStyle', 'videoSuggestions']
    };

    return this.generateJson<ChannelAnalysis>(prompt, schema);
  }

  // Video Series Generator
  async generateVideoSeries(topic: string): Promise<VideoSeries> {
    const prompt = `Create a cohesive 5-part YouTube video series plan about "${topic}". Provide an overall series title, a brief series description, and for each video part, include a compelling title and a short description of its content.`;
    const schema = {
      type: Type.OBJECT,
      properties: {
        seriesTitle: { type: Type.STRING },
        seriesDescription: { type: Type.STRING },
        videos: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              part: { type: Type.INTEGER },
              title: { type: Type.STRING },
              description: { type: Type.STRING },
            },
            required: ['part', 'title', 'description'],
          },
        },
      },
      required: ['seriesTitle', 'seriesDescription', 'videos'],
    };
    return this.generateJson<VideoSeries>(prompt, schema);
  }

  // Channel Slogan Generator
  generateChannelSlogans(topic: string): Promise<string[]> {
    const prompt = `Generate 10 short, catchy, and memorable slogans or taglines for a YouTube channel about "${topic}". Return them as a JSON object with a key "items" containing an array of strings.`;
    return this.generateStringList(prompt);
  }
}