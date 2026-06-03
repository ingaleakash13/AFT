import { Component, OnInit, OnDestroy, signal, ViewChild, ElementRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Avatar3D, AvatarState } from '../../components/avatar3d/avatar3d';
import { Avatar } from '../../components/avatar/avatar';
import { BackgroundScene } from '../../components/background-scene/background-scene';
import { ApiService, VoiceEntry } from '../../services/api';
import { AuthService } from '../../services/auth';
import { SarvamService } from '../../services/sarvam';
import { analyzeScene, SceneConfig } from '../../services/scene-analyzer';

interface Message {
  role: 'user' | 'bot';
  text: string;
  sources?: { title: string; score: number }[];
  time: Date;
}

@Component({
  selector: 'app-chat',
  imports: [CommonModule, FormsModule, RouterLink, MatIconModule, MatButtonModule, MatTooltipModule, MatProgressSpinnerModule, Avatar3D, Avatar, BackgroundScene],
  templateUrl: './chat.html',
  styleUrl: './chat.scss',
})
export class Chat implements OnInit, OnDestroy {
  @ViewChild('messagesEnd') messagesEnd!: ElementRef;

  messages = signal<Message[]>([]);
  question = '';
  avatarState = signal<AvatarState>('greeting');
  loading = signal(false);
  listening = signal(false);
  processing = signal(false);

  sidebarOpen = false;
  chatOpen = false;
  tweaksOpen = false;
  mode: 'talk' | 'message' = 'talk';

  contextExpression = signal('auto');
  contextGesture = signal('auto');
  contextGestureKey = signal('');
  sceneClass = signal('');
  sceneProps = signal<string[]>([]);
  bgScene = signal('default');
  currentWord = signal('');

  tweaks = {
    avatarMode: '2d' as '2d' | '3d',
    character: 'jake_toothless.glb',
    outfit: 'Crimson',
    expression: 'auto',
    gesture: 'auto',
    mood: 'Cheerful',
    energy: 0,
    timeOfDay: 'Night',
    speaker: 'default',
    pace: 1.0,
    pitch: 0.0,
    language: 'en-IN',
  };

  readonly characters = [
    { file: 'jake_toothless.glb', label: 'Jake Toothless' },
    { file: 'knight_cat.glb',     label: 'Knight Cat' },
    { file: 'Hero.glb',           label: 'Hero' },
    { file: 'Human.glb',          label: 'Human' },
    { file: 'Human2.glb',         label: 'Human 2' },
    { file: 'Aj.fbx',             label: 'AJ' },
  ];

  readonly outfits = ['Crimson', 'Emerald', 'Royal', 'Midnight', 'Sunset'];
  readonly expressions = ['auto', 'happy', 'surprised', 'angry', 'sad', 'wink', 'cool'];
  readonly gestures = ['auto', 'wave', 'thumbs', 'peace', 'hips', 'flex', 'open', 'sit'];
  readonly moods = ['Cheerful', 'Heroic', 'Dreamy'];
  readonly timesOfDay = ['Day', 'Sunset', 'Night'];

  readonly languages = [
    { code: 'en-IN', label: 'English' },
    { code: 'hi-IN', label: 'Hindi' },
    { code: 'bn-IN', label: 'Bengali' },
    { code: 'te-IN', label: 'Telugu' },
    { code: 'mr-IN', label: 'Marathi' },
    { code: 'ta-IN', label: 'Tamil' },
    { code: 'gu-IN', label: 'Gujarati' },
    { code: 'kn-IN', label: 'Kannada' },
    { code: 'ml-IN', label: 'Malayalam' },
    { code: 'pa-IN', label: 'Punjabi' },
  ];

  voices = signal<VoiceEntry[]>([{ id: 'default', label: 'Default (System)', type: 'system', reference_audio: null }]);

  cloneOpen = false;
  cloneName = '';
  cloneRecording = signal(false);
  cloneRecordSeconds = signal(0);
  hasRecording = signal(false);

  private audioCtx: AudioContext | null = null;
  private scriptProcessor: ScriptProcessorNode | null = null;
  private mediaStream: MediaStream | null = null;
  private pcmChunks: Float32Array[] = [];
  private readonly recSampleRate = 16000;
  private recordingTimer: any;

  readonly dayPalette: Record<string, string> = {
    Day:    '#f0f4ff',
    Sunset: '#fff4ed',
    Night:  '#f5f5ff',
  };

  private recognition: any = null;
  private activeSpeakStop: (() => void) | null = null;
  private contextRevertTimer: any;
  private greetingIdleTimer: any;

  constructor(public auth: AuthService, private api: ApiService, private sarvam: SarvamService, private router: Router) {}

  ngOnInit() {
    this.loadVoices();
    setTimeout(() => {
      this.avatarState.set('thinking');
      const name = this.auth.currentUser()?.full_name?.split(' ')[0] || 'there';
      this.addBotMessage(`Hello ${name}! I'm your AI Company Assistant. Ask me anything about company policies, SOPs, or procedures.`);
      this.greetingIdleTimer = setTimeout(() => this.avatarState.set('idle'), 2000);
    }, 2000);
  }

  ngOnDestroy() {
    this.recognition?.abort();
    this.activeSpeakStop?.();
    clearTimeout(this.contextRevertTimer);
    clearTimeout(this.greetingIdleTimer);
    clearInterval(this.recordingTimer);
    this.scriptProcessor?.disconnect();
    this.audioCtx?.close();
    this.mediaStream?.getTracks().forEach(t => t.stop());
  }

  private loadVoices() {
    this.api.listVoices().subscribe({
      next: (vs) => this.voices.set(vs),
      error: () => {},
    });
  }

  async startRecording() {
    // Tear down any previous recording session first
    this.scriptProcessor?.disconnect();
    this.scriptProcessor = null;
    this.audioCtx?.close();
    this.audioCtx = null;
    this.mediaStream?.getTracks().forEach(t => t.stop());
    this.mediaStream = null;
    clearInterval(this.recordingTimer);
    this.pcmChunks = [];

    // Update UI before the async gap so Angular sees the change immediately
    this.cloneRecording.set(true);
    this.cloneRecordSeconds.set(0);
    this.hasRecording.set(false);

    try {
      this.mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.audioCtx = new AudioContext({ sampleRate: this.recSampleRate });
      const source = this.audioCtx.createMediaStreamSource(this.mediaStream);
      this.scriptProcessor = this.audioCtx.createScriptProcessor(4096, 1, 1);
      this.scriptProcessor.onaudioprocess = (e) => {
        this.pcmChunks.push(new Float32Array(e.inputBuffer.getChannelData(0)));
      };
      source.connect(this.scriptProcessor);
      this.scriptProcessor.connect(this.audioCtx.destination);
      this.recordingTimer = setInterval(() => this.cloneRecordSeconds.update(n => n + 1), 1000);
    } catch (e) {
      this.cloneRecording.set(false);
      console.error('Mic access denied', e);
    }
  }

  stopRecording() {
    this.scriptProcessor?.disconnect();
    this.scriptProcessor = null;
    this.audioCtx?.close();
    this.audioCtx = null;
    this.mediaStream?.getTracks().forEach(t => t.stop());
    this.mediaStream = null;
    clearInterval(this.recordingTimer);
    this.cloneRecording.set(false);
    this.hasRecording.set(this.pcmChunks.length > 0);
  }

  submitClone() {
    if (!this.cloneName.trim() || !this.hasRecording()) return;
    const wavBlob = this.buildWavBlob();
    this.api.cloneVoice(this.cloneName, wavBlob).subscribe({
      next: (v) => {
        this.voices.update(vs => [...vs, v]);
        this.tweaks.speaker = v.id;
        this.cloneOpen = false;
        this.cloneName = '';
        this.pcmChunks = [];
        this.hasRecording.set(false);
        this.cloneRecordSeconds.set(0);
      },
      error: (e) => console.error('Voice clone failed', e),
    });
  }

  cancelClone() {
    if (this.cloneRecording()) this.stopRecording();
    this.cloneOpen = false;
    this.cloneName = '';
    this.pcmChunks = [];
    this.hasRecording.set(false);
    this.cloneRecordSeconds.set(0);
  }

  private buildWavBlob(): Blob {
    const totalLength = this.pcmChunks.reduce((n, c) => n + c.length, 0);
    const pcm = new Float32Array(totalLength);
    let off = 0;
    for (const c of this.pcmChunks) { pcm.set(c, off); off += c.length; }
    return new Blob([this.encodePcmToWav(pcm, this.recSampleRate)], { type: 'audio/wav' });
  }

  deleteVoice(id: string) {
    this.api.deleteVoice(id).subscribe(() => {
      this.voices.update(vs => vs.filter(v => v.id !== id));
      if (this.tweaks.speaker === id) this.tweaks.speaker = 'default';
    });
  }

  private encodePcmToWav(pcm: Float32Array, sampleRate: number): ArrayBuffer {
    const buf = new ArrayBuffer(44 + pcm.length * 2);
    const v = new DataView(buf);
    const str = (off: number, s: string) => { for (let i = 0; i < s.length; i++) v.setUint8(off + i, s.charCodeAt(i)); };
    str(0, 'RIFF');
    v.setUint32(4, 36 + pcm.length * 2, true);
    str(8, 'WAVE');
    str(12, 'fmt ');
    v.setUint32(16, 16, true);
    v.setUint16(20, 1, true);
    v.setUint16(22, 1, true);
    v.setUint32(24, sampleRate, true);
    v.setUint32(28, sampleRate * 2, true);
    v.setUint16(32, 2, true);
    v.setUint16(34, 16, true);
    str(36, 'data');
    v.setUint32(40, pcm.length * 2, true);
    let off = 44;
    for (let i = 0; i < pcm.length; i++) {
      const s = Math.max(-1, Math.min(1, pcm[i]));
      v.setInt16(off, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      off += 2;
    }
    return buf;
  }

  get effectiveExpression(): string {
    return this.tweaks.expression !== 'auto' ? this.tweaks.expression : this.contextExpression();
  }

  get effectiveGesture(): string {
    return this.tweaks.gesture !== 'auto' ? this.tweaks.gesture : this.contextGesture();
  }

  send() {
    const q = this.question.trim();
    if (!q || this.loading()) return;
    this.question = '';
    this.messages.update(m => [...m, { role: 'user', text: q, time: new Date() }]);
    clearTimeout(this.greetingIdleTimer);
    this.loading.set(true);
    this.avatarState.set('thinking');

    this.applyScene(analyzeScene(q));

    this.scrollDown();
    this.api.query(q).subscribe({
      next: (res) => {
        this.loading.set(false);
        this.applyScene(analyzeScene(res.answer));
        this.addBotMessage(res.answer, res.sources);
        this.speak(res.answer);
        this.saveHistory(q, res.answer);
      },
      error: () => {
        this.loading.set(false);
        this.avatarState.set('idle');
        this.contextExpression.set('sad');
        this.contextGesture.set('open');
        this.addBotMessage('Sorry, I encountered an error. Please try again.');
      },
    });
  }

  toggleMic() {
    if (this.loading()) return;

    if (this.listening()) {
      this.recognition?.stop();
      return;
    }

    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) return;

    this.recognition = new SR();
    this.recognition.lang = this.tweaks.language;
    this.recognition.continuous = false;
    this.recognition.interimResults = false;

    this.recognition.onstart = () => this.listening.set(true);

    this.recognition.onresult = (event: any) => {
      this.question = event.results[0][0].transcript;
    };

    this.recognition.onend = () => {
      this.listening.set(false);
      clearTimeout(this.greetingIdleTimer);
      this.avatarState.set('thinking');
      if (this.question.trim()) {
        this.send();
      } else {
        this.avatarState.set('idle');
      }
    };

    this.recognition.onerror = () => {
      this.listening.set(false);
      this.avatarState.set('idle');
    };

    this.recognition.start();
  }

  private async speak(text: string) {
    clearTimeout(this.contextRevertTimer);
    this.activeSpeakStop?.();
    this.activeSpeakStop = null;

    try {
      const { stop, totalDuration } = await this.sarvam.speak(
        text,
        this.tweaks.speaker,
        this.tweaks.pace,
        this.tweaks.pitch,
        this.tweaks.language,
      );
      this.activeSpeakStop = stop;
      this.avatarState.set('speaking');
      this.contextRevertTimer = setTimeout(() => {
        this.currentWord.set('');
        this.avatarState.set('idle');
        setTimeout(() => {
          this.contextExpression.set('auto');
          this.contextGesture.set('auto');
        }, 3500);
      }, totalDuration * 1000 + 200);
    } catch {
      this.avatarState.set('idle');
    }
  }

  private applyScene(scene: SceneConfig) {
    this.tweaks.outfit = scene.outfit;
    this.tweaks.mood   = scene.mood;
    this.tweaks.energy = scene.energy;
    this.tweaks.pace   = scene.voiceRate;
    this.tweaks.pitch  = 0.0;
    this.bgScene.set(scene.bgScene);
    this.sceneClass.set(scene.bgScene !== 'default' ? 'scene-' + scene.bgScene : '');
    this.sceneProps.set(scene.props);
    this.contextExpression.set(scene.expression);
    this.contextGesture.set(scene.gesture);
    if (scene.gesture && scene.gesture !== 'auto') {
      this.contextGestureKey.set(`${scene.gesture}|${Date.now()}`);
    }
  }

  private addBotMessage(text: string, sources?: any[]) {
    this.messages.update(m => [...m, { role: 'bot', text, sources, time: new Date() }]);
    this.scrollDown();
  }

  private scrollDown() {
    setTimeout(() => this.messagesEnd?.nativeElement?.scrollIntoView({ behavior: 'smooth' }), 50);
  }

  private saveHistory(question: string, answer: string) {
    const h = JSON.parse(localStorage.getItem('queryHistory') || '[]');
    h.unshift({ question, answer, time: new Date().toISOString() });
    localStorage.setItem('queryHistory', JSON.stringify(h.slice(0, 50)));
  }

  stopSpeaking() {
    this.activeSpeakStop?.();
    this.activeSpeakStop = null;
    this.currentWord.set('');
    this.avatarState.set('idle');
    clearTimeout(this.contextRevertTimer);
    this.contextExpression.set('auto');
    this.contextGesture.set('auto');
    this.contextGestureKey.set('');
  }

  setMode(m: 'talk' | 'message') {
    this.mode = m;
    if (m === 'talk') this.chatOpen = false;
  }

  logout() { this.auth.logout(); }
}
