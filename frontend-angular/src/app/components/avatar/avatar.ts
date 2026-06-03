import {
  Component, Input, OnChanges, AfterViewInit, OnDestroy, ViewChild, ElementRef,
} from '@angular/core';
import { buildHeroSvg } from './hero-svg';

export type AvatarState = 'idle' | 'speaking' | 'thinking' | 'greeting';

const MOODS: Record<string, { browTilt: number; energyScale: number }> = {
  Cheerful: { browTilt:  0, energyScale: 1.0 },
  Heroic:   { browTilt: -2, energyScale: 0.7 },
  Dreamy:   { browTilt:  3, energyScale: 0.5 },
};

@Component({
  selector: 'app-avatar',
  imports: [],
  templateUrl: './avatar.html',
  styleUrl: './avatar.scss',
})
export class Avatar implements AfterViewInit, OnChanges, OnDestroy {
  @Input() state: AvatarState = 'idle';
  @Input() outfit = 'Crimson';
  @Input() gender = 'male';
  @Input() customExpression = 'auto';
  @Input() customGesture = 'auto';
  @Input() mood = 'Cheerful';
  @Input() energy = 0;
  @Input() props: string[] = [];
  @Input() flipX = false;

  @ViewChild('heroContainer') containerRef!: ElementRef<HTMLDivElement>;

  private t = 0;
  private lastTs = 0;
  private frameId = 0;
  private mouthAmt = 0;

  ngAfterViewInit() {
    this.lastTs = performance.now();
    this.frameId = requestAnimationFrame((ts) => this.loop(ts));
  }

  ngOnChanges() {}

  ngOnDestroy() { cancelAnimationFrame(this.frameId); }

  private loop(ts: number) {
    const dt = Math.min((ts - this.lastTs) / 1000, 0.05);
    this.lastTs = ts;
    this.t += dt;
    this.containerRef.nativeElement.innerHTML = this.buildFrame();
    this.frameId = requestAnimationFrame((ts) => this.loop(ts));
  }

  private buildFrame(): string {
    const t = this.t;
    const s = this.state;
    const moodPreset = MOODS[this.mood] ?? MOODS['Cheerful'];

    // Base energy per state, scaled by mood and user slider
    const baseEnergy = s === 'greeting' ? 0.8 : s === 'speaking' ? 0.6 : 0.25;
    const energy = (baseEnergy + this.energy * 0.3) * moodPreset.energyScale;

    const flutter = t * (0.7 + 0.25 * energy);
    const billow  = (0.14 + 0.07 * Math.sin(t * 0.9)) * (0.5 + 0.5 * energy);
    const bounce  = Math.sin(t * 1.6) * 3 * energy;
    const rotation = Math.sin(t * 0.7) * 0.5 * energy;

    const blinkPhase = t % 5.2;
    const blink = blinkPhase < 0.18 ? Math.sin((blinkPhase / 0.18) * Math.PI) : 0;

    // Mouth
    let mouthTarget = 0;
    let viseme = 'rest';
    if (s === 'speaking') {
      const raw = Math.sin(t * 7.3) * 0.55 + Math.sin(t * 11.7) * 0.3 + Math.sin(t * 19.1) * 0.15;
      mouthTarget = Math.max(0, raw);
      viseme = mouthTarget > 0.55 ? 'A' : mouthTarget > 0.25 ? 'E' : mouthTarget > 0.1 ? 'L' : 'rest';
    } else if (s === 'greeting') {
      mouthTarget = 0.3 + Math.sin(t * 3) * 0.08;
      viseme = 'rest';
    }
    this.mouthAmt += (mouthTarget - this.mouthAmt) * 0.16;

    let expression: string;
    let gesture: string;
    if (this.customExpression !== 'auto') {
      expression = this.customExpression;
    } else {
      expression = s === 'speaking' ? 'happy' : s === 'thinking' ? 'cool' : s === 'greeting' ? 'surprised' : 'happy';
    }
    if (this.customGesture !== 'auto') {
      gesture = this.customGesture;
    } else {
      gesture = s === 'speaking' ? 'wave' : s === 'thinking' ? 'open' : s === 'greeting' ? 'wave' : 'hips';
    }

    let rightArmLift = 0, rightArmSwing = 0;
    const autoGesture = this.customGesture === 'auto';
    if (s === 'speaking' && (autoGesture || gesture === 'wave')) {
      rightArmLift = 0.85;
      rightArmSwing = Math.sin(t * 2.8) * 0.65;
    } else if (s === 'thinking' && autoGesture) {
      rightArmLift = 0.7;
    } else if (s === 'greeting') {
      rightArmLift = 1.0;
      rightArmSwing = Math.sin(t * 4.5) * 0.8;
    }

    return buildHeroSvg({
      flutter, billow, bounce, rotation, blink,
      viseme, mouthOpen: this.mouthAmt,
      rightArmLift, rightArmSwing,
      outfit: this.outfit,
      gender: this.gender,
      expression, gesture,
      browTilt: moodPreset.browTilt,
      props: this.props,
      speaking: s === 'speaking',
    });
  }
}
