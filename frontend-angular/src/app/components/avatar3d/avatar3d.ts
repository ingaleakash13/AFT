import {
  Component, Input, ViewChild, ElementRef,
  AfterViewInit, OnDestroy, OnChanges, SimpleChanges,
  HostListener, inject,
} from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js';

export type AvatarState = 'idle' | 'speaking' | 'thinking' | 'greeting';

const DEFAULT_AVATAR = 'models/jake_toothless.glb';
const RPM_CREATOR = 'https://demo.readyplayer.me/avatar?frameApi';

const EMOTIONS: Record<string, Record<string, number>> = {
  happy: {
    mouthSmileLeft: 0.85, mouthSmileRight: 0.85,
    cheekSquintLeft: 0.4,  cheekSquintRight: 0.4,
    eyeSquintLeft: 0.3,    eyeSquintRight: 0.3,
    browInnerUp: 0.2,
  },
  sad: {
    mouthFrownLeft: 0.7, mouthFrownRight: 0.7,
    browDownLeft: 0.5,   browDownRight: 0.5,
    browInnerUp: 0.6,
    eyeSquintLeft: 0.2,  eyeSquintRight: 0.2,
  },
  angry: {
    browDownLeft: 0.95,    browDownRight: 0.95,
    mouthFrownLeft: 0.5,   mouthFrownRight: 0.5,
    noseSneerLeft: 0.45,   noseSneerRight: 0.45,
    eyeSquintLeft: 0.6,    eyeSquintRight: 0.6,
  },
  surprised: {
    eyeWideLeft: 0.95,      eyeWideRight: 0.95,
    browInnerUp: 1.0,
    browOuterUpLeft: 0.85,  browOuterUpRight: 0.85,
    jawOpen: 0.55,
    mouthFunnel: 0.3,
  },
  cool: {
    mouthSmileLeft: 0.35,  mouthSmileRight: 0.35,
    eyeSquintLeft: 0.55,   eyeSquintRight: 0.55,
    browDownLeft: 0.2,     browDownRight: 0.2,
  },
  thinking: {
    browDownLeft: 0.45,
    eyeSquintLeft: 0.35,
    mouthPucker: 0.3,
    mouthLeft: 0.2,
  },
  wink: {
    eyeBlinkLeft: 1.0,
    mouthSmileLeft: 0.5, mouthSmileRight: 0.3,
  },
  neutral: {},
};

const VISEMES = [
  'viseme_aa', 'viseme_I', 'viseme_O', 'viseme_E',
  'viseme_U',  'viseme_PP', 'viseme_FF', 'viseme_CH',
  'viseme_SS', 'viseme_nn', 'viseme_RR', 'viseme_kk',
];

const CHAR_VISEME: Record<string, string> = {
  a: 'viseme_aa', e: 'viseme_E', i: 'viseme_I', o: 'viseme_O', u: 'viseme_U',
  p: 'viseme_PP', b: 'viseme_PP', m: 'viseme_PP',
  f: 'viseme_FF', v: 'viseme_FF',
  s: 'viseme_SS', z: 'viseme_SS',
  n: 'viseme_nn', l: 'viseme_nn',
  r: 'viseme_RR',
  k: 'viseme_kk', g: 'viseme_kk',
};

type V3 = [number, number, number];

interface GestureFrame {
  dur: number;
  rA?: V3; lA?: V3; rF?: V3; lF?: V3; rS?: V3; lS?: V3;
  wave?: boolean; nod?: boolean;
}

const GESTURES: Record<string, GestureFrame> = {
  wave:   { dur: 3.0, wave: true, rA: [0.45, 0, -1.3] },
  point:  { dur: 2.0, rA: [-0.15, 0.2, -1.0], rF: [0.4, 0, 0] },
  thumbs: { dur: 2.0, rA: [0.15, 0, -0.5] },
  flex:   { dur: 2.5, rA: [0.25, 0, -1.5], lA: [0.25, 0, 1.5], rF: [-1.1, 0, 0], lF: [-1.1, 0, 0] },
  open:   { dur: 2.0, rA: [0.1, 0, -0.5], lA: [0.1, 0, 0.5] },
  shrug:  { dur: 2.0, rS: [0, 0, -0.3], lS: [0, 0, 0.3], rA: [0, 0, -0.6], lA: [0, 0, 0.6] },
  peace:  { dur: 2.0, rA: [0.2, 0, -1.1] },
  hips:   { dur: 2.0, rA: [0.1, 0, -0.65], lA: [0.1, 0, 0.65] },
  nod:    { dur: 1.5, nod: true },
};

const SPEAK_GESTURES = ['open', 'wave', 'thumbs', 'nod', 'open', 'open'];

// Body-language per emotion — works on any rig (no morph targets needed)
// Values are BASE idle pose; reaction pulse multiplies these on emotion change
const EMOTION_POSE: Record<string, { spineX?: number; headXOff?: number; headYOff?: number; energyMult?: number }> = {
  happy:     { spineX:  0.12, headXOff: -0.08, energyMult: 1.5  },
  sad:       { spineX: -0.22, headXOff:  0.18, energyMult: 0.45 },
  angry:     { spineX:  0.18, headXOff: -0.12, headYOff: 0.08, energyMult: 1.3  },
  surprised: { spineX: -0.15, headXOff: -0.20, energyMult: 1.4  },
  thinking:  { spineX:  0.08, headXOff:  0.18, headYOff: -0.25, energyMult: 0.65 },
  cool:      { spineX:  0.06, headXOff: -0.04, energyMult: 0.85 },
  wink:      { spineX:  0.06, headXOff: -0.06, energyMult: 1.15 },
  neutral:   {},
};

@Component({
  selector: 'app-avatar3d',
  standalone: true,
  template: `
    <div class="av3d-host">
      <div #container class="av3d-canvas"></div>

      @if (loading) {
        <div class="av3d-loader">
          <div class="av3d-spinner"></div>
          <span>Loading hero…</span>
        </div>
      }

      <div class="av3d-badge" [class]="'badge-' + state">
        @switch (state) {
          @case ('idle')     { <span>● Ready</span> }
          @case ('thinking') { <span>⟳ Thinking...</span> }
          @case ('speaking') { <span>♬ Speaking</span> }
          @case ('greeting') { <span>👋 Hello!</span> }
        }
      </div>

      <button class="av3d-hero-btn" (click)="showCreator = true">✦ Change Hero</button>

      @if (showCreator) {
        <div class="av3d-overlay" (click)="showCreator = false">
          <div class="av3d-modal" (click)="$event.stopPropagation()">
            <div class="av3d-modal-header">
              <span>Create Your Hero</span>
              <button (click)="showCreator = false">✕</button>
            </div>
            <iframe class="av3d-iframe" [src]="creatorUrl" allow="camera *; microphone *"></iframe>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    :host { display: block; width: 100%; height: 100%; }

    .av3d-host { position: relative; width: 100%; height: 100%; overflow: hidden; }

    .av3d-canvas {
      width: 100%; height: 100%;
      canvas { display: block; width: 100% !important; height: 100% !important; }
    }

    .av3d-loader {
      position: absolute; inset: 0;
      display: flex; flex-direction: column;
      align-items: center; justify-content: center; gap: 14px;
      background: radial-gradient(ellipse at center, rgba(40,0,80,.45) 0%, transparent 70%);
      span { font-size: 13px; color: #c4b5fd; font-weight: 600; letter-spacing: .08em; }
    }

    .av3d-spinner {
      width: 44px; height: 44px;
      border: 3px solid rgba(139,92,246,.18);
      border-top-color: #8b5cf6;
      border-radius: 50%;
      animation: av-spin .75s linear infinite;
    }
    @keyframes av-spin { to { transform: rotate(360deg); } }

    .av3d-badge {
      position: absolute; top: 14px; left: 50%; transform: translateX(-50%);
      font-size: 11px; font-weight: 600; padding: 3px 12px;
      border-radius: 20px; letter-spacing: .05em;
      white-space: nowrap; pointer-events: none; backdrop-filter: blur(4px);
    }
    .badge-idle     { color: #fbbf24; background: rgba(251,191,36,.12); border: 1px solid rgba(251,191,36,.3); }
    .badge-thinking { color: #818cf8; background: rgba(129,140,248,.12); border: 1px solid rgba(129,140,248,.3); }
    .badge-speaking { color: #34d399; background: rgba(52,211,153,.12);  border: 1px solid rgba(52,211,153,.3); }
    .badge-greeting { color: #f472b6; background: rgba(244,114,182,.12); border: 1px solid rgba(244,114,182,.3); }

    .av3d-hero-btn {
      position: absolute; bottom: 14px; right: 14px;
      font-size: 10px; font-weight: 600; color: #a78bfa;
      background: rgba(139,92,246,.12); border: 1px solid rgba(139,92,246,.3);
      border-radius: 20px; padding: 4px 12px; cursor: pointer;
      letter-spacing: .06em; backdrop-filter: blur(4px);
      transition: background .2s, color .2s;
      &:hover { background: rgba(139,92,246,.28); color: #ddd6fe; }
    }

    .av3d-overlay {
      position: absolute; inset: 0; z-index: 100;
      background: rgba(0,0,0,.72); backdrop-filter: blur(6px);
      display: flex; align-items: center; justify-content: center;
    }

    .av3d-modal {
      width: 90%; max-width: 480px; height: 80%;
      background: #0f0a1e; border-radius: 16px; overflow: hidden;
      display: flex; flex-direction: column;
      border: 1px solid rgba(139,92,246,.35);
      box-shadow: 0 0 60px rgba(139,92,246,.25);
    }

    .av3d-modal-header {
      display: flex; justify-content: space-between; align-items: center;
      padding: 12px 16px; border-bottom: 1px solid rgba(139,92,246,.2);
      span { color: #e2d9f3; font-size: 13px; font-weight: 600; letter-spacing: .04em; }
      button { color: #6b7280; background: none; border: none; font-size: 18px; cursor: pointer; line-height: 1;
               &:hover { color: #e2d9f3; } }
    }

    .av3d-iframe { flex: 1; border: none; width: 100%; }
  `],
})
export class Avatar3D implements AfterViewInit, OnDestroy, OnChanges {
  @ViewChild('container') containerRef!: ElementRef<HTMLDivElement>;

  @Input() state: AvatarState = 'idle';
  @Input() customExpression = 'happy';
  @Input() customGesture = 'auto';
  @Input() gestureKey = '';
  @Input() energy = 1;
  @Input() currentWord = '';
  @Input() avatarModel = '';

  loading = true;
  showCreator = false;
  readonly creatorUrl: SafeResourceUrl;

  private san = inject(DomSanitizer);
  private initialized = false;

  private avatarUrl = DEFAULT_AVATAR;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;
  private mixer?: THREE.AnimationMixer;
  private model?: THREE.Group;
  private clock = new THREE.Clock();
  private rafId = 0;
  private ro!: ResizeObserver;
  private gradMap!: THREE.DataTexture;

  private bones: Record<string, THREE.Bone> = {};
  private morphMeshes: THREE.Mesh[] = [];
  private jawBone?: THREE.Bone;

  private jaw = 0;
  private headX = 0; private headY = 0;
  private spineY = 0; private spineX = 0;
  private reactionPulse = 0;
  private time = 0;

  private emotionCur: Record<string, number> = {};
  private emotionTgt: Record<string, number> = {};

  private visemeIdx = 0;
  private visemeTimer = 0;
  private blinkTimer = 0;
  private blinkVal = 0;

  // Gesture state
  private gName = '';
  private gTime = 0;
  private gDur = 0;
  private rA: V3 = [0,0,0]; private rAt: V3 = [0,0,0];
  private lA: V3 = [0,0,0]; private lAt: V3 = [0,0,0];
  private rF: V3 = [0,0,0]; private rFt: V3 = [0,0,0];
  private lF: V3 = [0,0,0]; private lFt: V3 = [0,0,0];
  private rS: V3 = [0,0,0]; private rSt: V3 = [0,0,0];
  private lS: V3 = [0,0,0]; private lSt: V3 = [0,0,0];
  private speakGestureTimer = 0;

  // Word-level lip sync
  private wVis: string[] = [];
  private wVIdx = 0;
  private wVTimer = 0;

  constructor() {
    this.creatorUrl = this.san.bypassSecurityTrustResourceUrl(RPM_CREATOR);
  }

  @HostListener('window:message', ['$event'])
  onMessage(event: MessageEvent) {
    let url: string | null = null;
    if (typeof event.data === 'string') {
      try {
        const parsed = JSON.parse(event.data);
        url = parsed?.data?.url ?? parsed?.data?.avatarUrl ?? null;
      } catch {
        if (event.data.includes('readyplayer.me') || event.data.endsWith('.glb')) url = event.data;
      }
    } else if (event.data?.source === 'readyplayerme') {
      url = event.data?.data?.url ?? null;
    }
    if (url) {
      const base = url.includes('.glb') ? url : `${url}.glb`;
      const full = base.includes('?') ? `${base}&morphTargets=ARKit,Oculus Visemes` : `${base}?morphTargets=ARKit,Oculus Visemes`;
      this.avatarUrl = full;
      this.reloadAvatar();
      this.showCreator = false;
    }
  }

  ngAfterViewInit() {
    this.initThree();
    this.reloadAvatar();
    this.loop();
    this.initialized = true;
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(this.containerRef.nativeElement);
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['customExpression']) this.setEmotion(this.customExpression);
    if (changes['state'])           this.onStateChange();
    if (changes['gestureKey'] && this.gestureKey) {
      const name = this.gestureKey.split('|')[0];
      if (name && name !== 'auto') this.triggerGesture(name);
    }
    if (changes['currentWord'] && this.currentWord) {
      this.onWord(this.currentWord);
    }
    if (changes['avatarModel'] && this.avatarModel && this.initialized) {
      this.avatarUrl = 'models/' + this.avatarModel;
      this.reloadAvatar();
    }
  }

  ngOnDestroy() {
    cancelAnimationFrame(this.rafId);
    this.ro?.disconnect();
    this.renderer?.dispose();
    this.gradMap?.dispose();
  }

  private initThree() {
    const el = this.containerRef.nativeElement;
    const w = el.clientWidth  || 400;
    const h = el.clientHeight || 700;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(26, w / h, 0.01, 100);
    this.camera.position.set(0, 1.42, 3.1);
    this.camera.lookAt(0, 1.58, 0);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.35;
    el.appendChild(this.renderer.domElement);

    // 3-step cartoon gradient for toon shading
    const steps = new Uint8Array([70, 160, 255]);
    this.gradMap = new THREE.DataTexture(steps, steps.length, 1, THREE.RedFormat);
    this.gradMap.minFilter = THREE.NearestFilter;
    this.gradMap.magFilter = THREE.NearestFilter;
    this.gradMap.needsUpdate = true;

    this.scene.add(new THREE.AmbientLight(0x180828, 1.4));

    const key = new THREE.DirectionalLight(0xfff2d0, 4.0);
    key.position.set(1.5, 5.5, 3.5);
    key.castShadow = true;
    key.shadow.mapSize.setScalar(1024);
    this.scene.add(key);

    const rimL = new THREE.DirectionalLight(0x6020ff, 2.8);
    rimL.position.set(-3.5, 3.5, -2);
    this.scene.add(rimL);

    const rimR = new THREE.DirectionalLight(0xffaa20, 2.0);
    rimR.position.set(3.5, 2.5, -1.5);
    this.scene.add(rimR);

    const under = new THREE.DirectionalLight(0x4040ff, 0.8);
    under.position.set(0, -2.5, 1.5);
    this.scene.add(under);
  }

  private applyToon(mesh: THREE.Mesh) {
    const convert = (m: THREE.Material): THREE.Material => {
      if (!(m instanceof THREE.MeshStandardMaterial)) return m;
      if (m.transparent && m.opacity < 0.85) return m;
      const t = new THREE.MeshToonMaterial({
        color: m.color.clone(),
        map: m.map,
        gradientMap: this.gradMap,
        transparent: m.transparent,
        opacity: m.opacity,
        side: m.side,
      });
      m.dispose();
      return t;
    };
    mesh.material = Array.isArray(mesh.material)
      ? mesh.material.map(convert)
      : convert(mesh.material);
  }

  private reloadAvatar() {
    if (this.model) {
      this.scene.remove(this.model);
      this.model = undefined;
      this.bones = {};
      this.morphMeshes = [];
      this.jawBone = undefined;
      this.mixer = undefined;
    }
    this.loading = true;

    const onLoad = (m: THREE.Group, animations: THREE.AnimationClip[]) => {
      const box  = new THREE.Box3().setFromObject(m);
      const size = box.getSize(new THREE.Vector3());
      m.scale.setScalar(2.2 / size.y);
      const sb = new THREE.Box3().setFromObject(m);
      m.position.y = -sb.min.y;

      m.traverse((child) => {
        const mesh = child as THREE.Mesh;
        if (mesh.isMesh) {
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          this.applyToon(mesh);
          if (mesh.morphTargetDictionary && mesh.morphTargetInfluences) {
            this.morphMeshes.push(mesh);
          }
        }
        const bone = child as THREE.Bone;
        if (bone.isBone) {
          const key = bone.name.replace(/mixamorig[_:]?/i, '').toLowerCase();
          this.bones[key] = bone;
        }
      });

      this.jawBone = this.b('jaw', 'lowerjaw', 'jaw_master', 'jawbone', 'lower_jaw', 'mandible');

      if (animations.length) {
        this.mixer = new THREE.AnimationMixer(m);
        const clip = animations.find(a => /idle/i.test(a.name)) ?? animations[0];
        this.mixer.clipAction(clip).play();
      }

      console.log('[Avatar3D] bones:', Object.keys(this.bones).sort().join(', '));
      console.log('[Avatar3D] morph meshes:', this.morphMeshes.length, '| jaw bone:', !!this.jawBone);

      this.model = m;
      this.scene.add(m);
      this.fitCamera(m);
      this.loading = false;
      this.setEmotion(this.customExpression);
    };

    const onErr = (err: unknown) => { console.error('Avatar load error:', err); this.loading = false; };

    if (this.avatarUrl.endsWith('.fbx')) {
      new FBXLoader().load(this.avatarUrl, (fbx) => onLoad(fbx, fbx.animations), undefined, onErr);
    } else {
      new GLTFLoader().load(this.avatarUrl, (gltf) => onLoad(gltf.scene, gltf.animations), undefined, onErr);
    }
  }

  private fitCamera(m: THREE.Group) {
    const box = new THREE.Box3().setFromObject(m);
    const sz  = box.getSize(new THREE.Vector3());
    const ctr = box.getCenter(new THREE.Vector3());

    const vFov = this.camera.fov * Math.PI / 180;
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * this.camera.aspect);

    const dH = (sz.y / 2) / Math.tan(vFov / 2);
    const dW = (sz.x / 2) / Math.tan(hFov / 2);
    const dist = Math.max(dH, dW) * 1.2;

    this.camera.position.set(0, ctr.y, dist);
    this.camera.lookAt(0, ctr.y * 0.9, 0);
    this.camera.updateProjectionMatrix();
  }

  private triggerGesture(name: string) {
    const g = GESTURES[name];
    if (!g) return;
    this.gName = name;
    this.gTime = 0;
    this.gDur  = g.dur;
    this.rAt = g.rA ? [g.rA[0], g.rA[1], g.rA[2]] : [0, 0, 0];
    this.lAt = g.lA ? [g.lA[0], g.lA[1], g.lA[2]] : [0, 0, 0];
    this.rFt = g.rF ? [g.rF[0], g.rF[1], g.rF[2]] : [0, 0, 0];
    this.lFt = g.lF ? [g.lF[0], g.lF[1], g.lF[2]] : [0, 0, 0];
    this.rSt = g.rS ? [g.rS[0], g.rS[1], g.rS[2]] : [0, 0, 0];
    this.lSt = g.lS ? [g.lS[0], g.lS[1], g.lS[2]] : [0, 0, 0];
  }

  private onWord(word: string) {
    const vis: string[] = [];
    for (const ch of word.toLowerCase()) {
      const v = CHAR_VISEME[ch];
      if (v && vis[vis.length - 1] !== v) vis.push(v);
    }
    this.wVis   = vis.length ? vis : ['viseme_PP'];
    this.wVIdx  = 0;
    this.wVTimer = 0;
  }

  private setEmotion(name: string) {
    this.emotionTgt = { ...(EMOTIONS[name] ?? EMOTIONS['neutral']) };
    this.reactionPulse = 1.0;
  }

  private onStateChange() {
    switch (this.state) {
      case 'thinking': this.setEmotion('thinking'); break;
      case 'greeting': this.setEmotion('happy'); this.triggerGesture('wave'); break;
      case 'speaking': this.speakGestureTimer = 1.5; break; // keep scene-set emotion
      case 'idle':     this.setEmotion(this.customExpression || 'neutral'); break;
    }
  }

  private b(...names: string[]): THREE.Bone | undefined {
    for (const n of names) { const b = this.bones[n.toLowerCase()]; if (b) return b; }
    return undefined;
  }

  private lerp(cur: number, tgt: number, spd: number, dt: number) {
    return cur + (tgt - cur) * Math.min(1, spd * dt);
  }

  private lerp3(cur: V3, tgt: V3, spd: number, dt: number) {
    const f = Math.min(1, spd * dt);
    cur[0] += (tgt[0] - cur[0]) * f;
    cur[1] += (tgt[1] - cur[1]) * f;
    cur[2] += (tgt[2] - cur[2]) * f;
  }

  private loop() {
    this.rafId = requestAnimationFrame(() => this.loop());
    const dt = Math.min(this.clock.getDelta(), 0.05);
    this.time += dt;
    this.mixer?.update(dt);
    if (this.model) this.animate(dt);
    this.renderer.render(this.scene, this.camera);
  }

  private animate(dt: number) {
    const t = this.time;
    const e = Math.max(0.5, this.energy);

    // ── Gesture timer ──────────────────────────────────────────────────────
    if (this.gName) {
      this.gTime += dt;
      if (this.gTime >= this.gDur) {
        this.gName = '';
        this.rAt = [0,0,0]; this.lAt = [0,0,0];
        this.rFt = [0,0,0]; this.lFt = [0,0,0];
        this.rSt = [0,0,0]; this.lSt = [0,0,0];
      }
    }

    // Auto gestures while speaking
    const speaking = this.state === 'speaking';
    if (speaking && !this.gName) {
      this.speakGestureTimer -= dt;
      if (this.speakGestureTimer <= 0) {
        const pick = SPEAK_GESTURES[Math.floor(Math.random() * SPEAK_GESTURES.length)];
        this.triggerGesture(pick);
        this.speakGestureTimer = 2.5 + Math.random() * 3;
      }
    }

    // ── Blink ──────────────────────────────────────────────────────────────
    this.blinkTimer -= dt;
    if (this.blinkTimer <= 0) {
      this.blinkVal   = 1;
      this.blinkTimer = 3.2 + Math.random() * 2.5;
    }
    if (this.blinkVal > 0) this.blinkVal = Math.max(0, this.blinkVal - dt * 14);
    const blink = Math.sin(Math.min(this.blinkVal, 1) * Math.PI);

    // ── Emotion body language (works on any rig) ───────────────────────────
    const pose = EMOTION_POSE[this.customExpression] ?? {};
    const eEff = e * (pose.energyMult ?? 1);

    // Reaction pulse: decays from 1→0 over ~1.5s on each emotion change
    this.reactionPulse = Math.max(0, this.reactionPulse - dt * 0.7);
    const pulse = this.reactionPulse;

    // ── Head ───────────────────────────────────────────────────────────────
    const hxBase = (pose.headXOff ?? 0) * (1 + pulse * 2.5);
    const hyBase = (pose.headYOff ?? 0) * (1 + pulse * 2.5);
    let hxT = Math.sin(t * 0.55) * 0.025 * eEff + hxBase;
    let hyT = Math.sin(t * 0.38) * 0.018 * eEff + hyBase;
    if (this.state === 'thinking') { hxT += 0.22; hyT -= 0.28; }
    if (this.state === 'greeting') { hxT -= 0.12; }
    if (this.gName === 'nod') hxT = Math.sin(this.gTime * 10) * 0.30;

    this.headX = this.lerp(this.headX, hxT, 5, dt);
    this.headY = this.lerp(this.headY, hyT, 5, dt);
    const head = this.b('head', 'head_jnt', 'bip_head', 'mixamorig:head',
                         'cc_base_head', 'head.x', 'head_bone', 'skeleton:head');
    if (head) { head.rotation.x = this.headX; head.rotation.y = this.headY; }

    // ── Spine sway + emotion lean ──────────────────────────────────────────
    this.spineY = this.lerp(this.spineY, Math.sin(t * 0.42) * 0.012 * eEff, 3, dt);
    const spineXTgt = (pose.spineX ?? 0) * (1 + pulse * 2.0);
    this.spineX = this.lerp(this.spineX, spineXTgt, 2.5, dt);
    const spine = this.b('spine2', 'spine1', 'spine', 'hips', 'pelvis',
                          'bip_spine', 'torso', 'body', 'chest', 'upperbody',
                          'cc_base_spine02', 'spine_02', 'spine.001');
    if (spine) { spine.rotation.y = this.spineY; spine.rotation.x = this.spineX; }

    // ── Jaw / viseme ───────────────────────────────────────────────────────
    const jawTgt = speaking
      ? Math.max(0, Math.sin(t * 8.5) * 0.25 + Math.sin(t * 15) * 0.12) * eEff
      : 0;
    this.jaw = this.lerp(this.jaw, jawTgt, 16, dt);

    // Jaw bone lip sync — fallback for models without morph targets
    if (this.jawBone) this.jawBone.rotation.x = this.jaw * 0.7;

    if (speaking) {
      this.wVTimer -= dt;
      if (this.wVTimer <= 0) {
        this.wVIdx = (this.wVIdx + 1) % (this.wVis.length || 1);
        this.visemeIdx = (this.visemeIdx + 1) % VISEMES.length;
        this.wVTimer = 0.08 + Math.random() * 0.07;
      }
    } else {
      this.wVIdx = 0; this.visemeIdx = 0; this.wVTimer = 0;
    }

    // ── Gesture arm animation ──────────────────────────────────────────────
    this.animateGestureBones(dt);

    // ── Smooth emotion blend ───────────────────────────────────────────────
    const allKeys = new Set([...Object.keys(this.emotionCur), ...Object.keys(this.emotionTgt)]);
    for (const k of allKeys) {
      const c = this.emotionCur[k] ?? 0;
      const g = this.emotionTgt[k] ?? 0;
      this.emotionCur[k] = this.lerp(c, g, 5, dt);
    }

    // ── Apply morph targets ────────────────────────────────────────────────
    for (const mesh of this.morphMeshes) {
      const dict = mesh.morphTargetDictionary!;
      const inf  = mesh.morphTargetInfluences!;
      const set  = (n: string, v: number) => {
        if (dict[n] !== undefined) inf[dict[n]] = THREE.MathUtils.clamp(v, 0, 1);
      };

      for (let i = 0; i < inf.length; i++) inf[i] = 0;

      for (const [k, v] of Object.entries(this.emotionCur)) {
        if (v > 0.001) set(k, v);
      }

      set('eyeBlinkLeft',  blink);
      set('eyeBlinkRight', blink);
      set('jawOpen',   this.jaw * 0.6);
      set('mouthOpen', this.jaw * 0.5);

      if (speaking && this.jaw > 0.02) {
        const vis = this.wVis.length > 0 ? this.wVis[this.wVIdx] : VISEMES[this.visemeIdx];
        set(vis, Math.min(1, this.jaw * 4));
      }
    }
  }

  private animateGestureBones(dt: number) {
    // Wave: set forearm target to live sine value
    if (this.gName === 'wave') {
      this.rFt = [0, Math.sin(this.gTime * 9) * 0.42, 0];
    }

    this.lerp3(this.rA, this.rAt, 5, dt);
    this.lerp3(this.lA, this.lAt, 5, dt);
    this.lerp3(this.rF, this.rFt, 5, dt);
    this.lerp3(this.lF, this.lFt, 5, dt);
    this.lerp3(this.rS, this.rSt, 5, dt);
    this.lerp3(this.lS, this.lSt, 5, dt);

    const add = (bone: THREE.Bone | undefined, v: V3) => {
      if (!bone || (Math.abs(v[0]) < 0.003 && Math.abs(v[1]) < 0.003 && Math.abs(v[2]) < 0.003)) return;
      bone.rotation.x += v[0];
      bone.rotation.y += v[1];
      bone.rotation.z += v[2];
    };

    // Humanoid arms
    add(this.b('rightarm',     'upper_arm_r',  'rightupperarm',  'arm.r',      'r_upperarm',
               'bip_r_upperarm', 'upperarm_r', 'cc_base_r_upperarm', 'right_arm',
               // wing fallback for quadrupeds
               'wing_r', 'wing.r', 'rightwing', 'r_wing'), this.rA);
    add(this.b('leftarm',      'upper_arm_l',  'leftupperarm',   'arm.l',      'l_upperarm',
               'bip_l_upperarm', 'upperarm_l', 'cc_base_l_upperarm', 'left_arm',
               'wing_l', 'wing.l', 'leftwing',  'l_wing'), this.lA);
    add(this.b('rightforearm', 'lower_arm_r',  'rightlowerarm',  'forearm.r',  'r_forearm',
               'bip_r_forearm',  'forearm_r',  'cc_base_r_forearm'), this.rF);
    add(this.b('leftforearm',  'lower_arm_l',  'leftlowerarm',   'forearm.l',  'l_forearm',
               'bip_l_forearm',  'forearm_l',  'cc_base_l_forearm'), this.lF);
    add(this.b('rightshoulder','shoulder_r',   'r_shoulder',     'bip_r_clavicle',
               // neck/tail fallback for non-humanoid gestures
               'neck', 'neck_01', 'neck1', 'neck.x'), this.rS);
    add(this.b('leftshoulder', 'shoulder_l',   'l_shoulder',     'bip_l_clavicle',
               'tail', 'tail_01', 'tail1', 'tail.x'), this.lS);
  }

  private resize() {
    const el = this.containerRef.nativeElement;
    const w = el.clientWidth, h = el.clientHeight;
    if (!w || !h) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }
}
