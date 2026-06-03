import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { ApiService } from './api';

@Injectable({ providedIn: 'root' })
export class SarvamService {
  private synthesis = window.speechSynthesis;

  constructor(private api: ApiService) {}

  private getVoice(lang: string): SpeechSynthesisVoice | null {
    const voices = this.synthesis.getVoices();
    return (
      voices.find(v => v.lang === lang && v.name.includes('Microsoft')) ||
      voices.find(v => v.lang.startsWith(lang.split('-')[0]) && v.name.includes('Microsoft')) ||
      voices.find(v => v.lang === lang) ||
      null
    );
  }

  async speak(
    text: string,
    speaker: string,
    pace: number,
    _pitch: number,
    languageCode = 'en-IN',
  ): Promise<{ stop: () => void; totalDuration: number }> {
    this.synthesis.cancel();

    if (speaker !== 'default') {
      return this.speakCloned(text, speaker, languageCode);
    }

    const utterance = new SpeechSynthesisUtterance(text.slice(0, 1500));
    utterance.lang = languageCode;
    utterance.rate = Math.max(0.5, Math.min(2, pace));
    utterance.pitch = 1.0;

    const voice = this.getVoice(languageCode);
    if (voice) utterance.voice = voice;

    const wordCount = text.trim().split(/\s+/).length;
    const totalDuration = (wordCount / (130 * pace)) * 60;
    const stop = () => this.synthesis.cancel();

    this.synthesis.speak(utterance);
    return { stop, totalDuration };
  }

  private async speakCloned(
    text: string,
    voiceId: string,
    languageCode: string,
  ): Promise<{ stop: () => void; totalDuration: number }> {
    const buffer = await firstValueFrom(this.api.ttsLocal(text, voiceId, languageCode));
    const ctx = new AudioContext();
    const audioBuffer = await ctx.decodeAudioData(buffer as ArrayBuffer);
    const source = ctx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(ctx.destination);
    source.start();
    const totalDuration = audioBuffer.duration;
    const stop = () => { try { source.stop(); } catch { /* already stopped */ } ctx.close(); };
    return { stop, totalDuration };
  }
}
