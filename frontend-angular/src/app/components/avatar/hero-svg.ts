// SVG string generation — ported from hero.jsx

export interface HeroProps {
  rotation?: number; flutter?: number; billow?: number;
  blink?: number; bounce?: number; viseme?: string; mouthOpen?: number;
  leftArmLift?: number; leftArmSwing?: number;
  rightArmLift?: number; rightArmSwing?: number;
  outfit?: string; gender?: string; expression?: string;
  gesture?: string; browTilt?: number; props?: string[];
  speaking?: boolean;
}

interface Outfit {
  cape: string; capeDk: string; capeLt: string;
  suit: string; suitDk: string; suitLt: string;
  accent: string; accentDk: string; accentLt: string;
}

const OUTFITS: Record<string, Outfit> = {
  Crimson:  { cape:'#D8342B',capeDk:'#8E1810',capeLt:'#F25548',suit:'#1F4FAE',suitDk:'#10306E',suitLt:'#3870D8',accent:'#E8842A',accentDk:'#A85416',accentLt:'#FFB55A' },
  Emerald:  { cape:'#1E8C4F',capeDk:'#0E5A30',capeLt:'#3FB872',suit:'#2A2E3D',suitDk:'#15182A',suitLt:'#444A5E',accent:'#E8C84A',accentDk:'#9C8410',accentLt:'#FFE680' },
  Royal:    { cape:'#3F5BD8',capeDk:'#1F2D80',capeLt:'#6788FF',suit:'#1A1F38',suitDk:'#0A0E20',suitLt:'#2A335A',accent:'#E8D14A',accentDk:'#A88E10',accentLt:'#FFEB80' },
  Midnight: { cape:'#5A2E8A',capeDk:'#2E1450',capeLt:'#8A5BC0',suit:'#1F2440',suitDk:'#0E1228',suitLt:'#3A405A',accent:'#C0A0FF',accentDk:'#5A3FA0',accentLt:'#E0CCFF' },
  Sunset:   { cape:'#E8553D',capeDk:'#9C2A18',capeLt:'#FF7F60',suit:'#3A2E5A',suitDk:'#1F1838',suitLt:'#5A4A80',accent:'#F8E04A',accentDk:'#A88410',accentLt:'#FFEC80' },
  Sherwani: { cape:'#8B1A38',capeDk:'#560E20',capeLt:'#C02848',suit:'#D4AF37',suitDk:'#9C8010',suitLt:'#F8DC60',accent:'#FFD700',accentDk:'#C09800',accentLt:'#FFEC80' },
};

function cc(v: number, mn: number, mx: number) { return Math.max(mn, Math.min(mx, v)); }

function heroDefs(outfit = 'Crimson'): string {
  const o = OUTFITS[outfit] ?? OUTFITS['Crimson'];
  return `<defs>
<filter id="depth3d" x="-20%" y="-20%" width="140%" height="140%">
  <feGaussianBlur in="SourceAlpha" stdDeviation="6" result="blur"/>
  <feOffset dx="-5" dy="12" result="offset"/>
  <feComposite in="SourceGraphic" in2="offset" operator="over"/>
</filter>
<filter id="specular" x="-10%" y="-10%" width="120%" height="120%">
  <feSpecularLighting in="SourceGraphic" surfaceScale="4" specularConstant="1.2" specularExponent="28" result="spec" lighting-color="white">
    <fePointLight x="-120" y="-200" z="300"/>
  </feSpecularLighting>
  <feComposite in="spec" in2="SourceGraphic" operator="in" result="specClip"/>
  <feBlend in="SourceGraphic" in2="specClip" mode="screen"/>
</filter>
<filter id="ao" x="-5%" y="-5%" width="110%" height="110%">
  <feGaussianBlur in="SourceAlpha" stdDeviation="4" result="b"/>
  <feColorMatrix in="b" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.55 0" result="shadow"/>
  <feComposite in="shadow" in2="SourceGraphic" operator="out"/>
</filter>
<linearGradient id="capeGrad" x1="0.15" y1="0" x2="0.85" y2="1">
  <stop offset="0%" stop-color="${o.capeLt}"/><stop offset="35%" stop-color="${o.cape}"/><stop offset="100%" stop-color="${o.capeDk}"/>
</linearGradient>
<radialGradient id="capeHi" cx="0.28" cy="0.18" r="0.65">
  <stop offset="0%" stop-color="rgba(255,255,255,0.55)"/><stop offset="45%" stop-color="rgba(255,255,255,0.12)"/><stop offset="100%" stop-color="rgba(0,0,0,0.1)"/>
</radialGradient>
<linearGradient id="suitGrad" x1="0.1" y1="0" x2="0.9" y2="1">
  <stop offset="0%" stop-color="${o.suitLt}"/><stop offset="45%" stop-color="${o.suit}"/><stop offset="100%" stop-color="${o.suitDk}"/>
</linearGradient>
<radialGradient id="suitHi" cx="0.38" cy="0.2" r="0.55">
  <stop offset="0%" stop-color="rgba(255,255,255,0.45)"/><stop offset="55%" stop-color="rgba(255,255,255,0.08)"/><stop offset="100%" stop-color="rgba(0,0,0,0.08)"/>
</radialGradient>
<radialGradient id="skinGrad" cx="0.42" cy="0.35" r="0.68">
  <stop offset="0%" stop-color="#FFF0DC"/><stop offset="45%" stop-color="#F7CDA7"/><stop offset="100%" stop-color="#C47848"/>
</radialGradient>
<radialGradient id="skinHi" cx="0.38" cy="0.22" r="0.38">
  <stop offset="0%" stop-color="rgba(255,255,255,0.65)"/><stop offset="60%" stop-color="rgba(255,255,255,0.1)"/><stop offset="100%" stop-color="rgba(255,255,255,0)"/>
</radialGradient>
<radialGradient id="cheekGlow" cx="0.5" cy="0.5" r="0.5">
  <stop offset="0%" stop-color="rgba(245,140,110,0.7)"/><stop offset="100%" stop-color="rgba(245,140,110,0)"/>
</radialGradient>
<linearGradient id="hairGrad" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0%" stop-color="#5A3120"/><stop offset="60%" stop-color="#3B2014"/><stop offset="100%" stop-color="#23120A"/>
</linearGradient>
<linearGradient id="accentGrad" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0%" stop-color="${o.accentLt}"/><stop offset="50%" stop-color="${o.accent}"/><stop offset="100%" stop-color="${o.accentDk}"/>
</linearGradient>
<radialGradient id="emblemGrad" cx="0.5" cy="0.4" r="0.6">
  <stop offset="0%" stop-color="#FFFAEA"/><stop offset="70%" stop-color="#F8E9C2"/><stop offset="100%" stop-color="#D5B47A"/>
</radialGradient>
<radialGradient id="eyeWhite" cx="0.45" cy="0.35" r="0.65">
  <stop offset="0%" stop-color="#FFFFFF"/><stop offset="80%" stop-color="#EDE8E0"/><stop offset="100%" stop-color="#C8C0B0"/>
</radialGradient>
<radialGradient id="iris" cx="0.5" cy="0.5" r="0.5">
  <stop offset="0%" stop-color="#3F6FB5"/><stop offset="60%" stop-color="#1F4280"/><stop offset="100%" stop-color="#0F2350"/>
</radialGradient>
<radialGradient id="capHi" cx="0.4" cy="0.2" r="0.6">
  <stop offset="0%" stop-color="rgba(255,255,255,0.4)"/><stop offset="100%" stop-color="rgba(255,255,255,0)"/>
</radialGradient>
<linearGradient id="bootGrad" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0%" stop-color="${o.capeLt}"/><stop offset="50%" stop-color="${o.cape}"/><stop offset="100%" stop-color="${o.capeDk}"/>
</linearGradient>
<radialGradient id="limbHi" cx="0.4" cy="0.3" r="0.6">
  <stop offset="0%" stop-color="rgba(255,255,255,0.25)"/><stop offset="100%" stop-color="rgba(255,255,255,0)"/>
</radialGradient>
</defs>`;
}

function capeStr(flutter: number, billow: number): string {
  const wave  = Math.sin(flutter * Math.PI * 2);
  const wave2 = Math.sin(flutter * Math.PI * 2 + 1.4);
  const spread = 1 + billow * 0.35;
  const lx = -110 * spread + wave * 8;
  const rx =  110 * spread - wave2 * 8;
  const by = 240 + billow * 18;
  const md = 200 + wave * 10;

  const shadowPath = `M -55 -20 C ${lx*.7} 30,${lx} 140,${lx*.95} ${by} Q -40 ${md+18},0 ${by-6} Q 40 ${md+18},${rx*.95} ${by} C ${rx} 140,${rx*.7} 30,55 -20 Z`;
  const mainPath   = `M -50 -25 C ${lx*.65} 25,${lx*.95} 130,${lx*.9} ${by-10} Q -35 ${md+8},0 ${by-18} Q 35 ${md+8},${rx*.9} ${by-10} C ${rx*.95} 130,${rx*.65} 25,50 -25 Z`;

  return `<g>
<path d="${shadowPath}" fill="#6E1009" opacity="0.7"/>
<path d="${mainPath}" fill="url(#capeGrad)"/>
<path d="${mainPath}" fill="url(#capeHi)"/>
<path d="M -28 -10 C ${lx*.4} 30,${lx*.55} 110,${lx*.5} ${by-50}" stroke="rgba(255,255,255,0.22)" stroke-width="8" fill="none" stroke-linecap="round"/>
<path d="M 28 -10 C ${rx*.4} 30,${rx*.55} 110,${rx*.5} ${by-50}" stroke="rgba(0,0,0,0.18)" stroke-width="8" fill="none" stroke-linecap="round"/>
<path d="M ${lx*.92} ${by-8} Q -35 ${md+14},0 ${by-22} Q 35 ${md+14},${rx*.92} ${by-8}" stroke="rgba(255,180,160,0.45)" stroke-width="3" fill="none"/>
</g>`;
}

function handStr(pose: string): string {
  const fs = 'rgba(120,70,50,0.45)';
  if (pose === 'open' || pose === 'wave') return `<g>
<ellipse cx="6" cy="14" rx="32" ry="28" fill="url(#skinGrad)"/>
<ellipse cx="6" cy="14" rx="32" ry="28" fill="url(#skinHi)"/>
<rect x="-22" y="-22" width="12" height="28" rx="6" fill="url(#skinGrad)" stroke="${fs}" stroke-width="1.5"/>
<rect x="-8" y="-32" width="13" height="38" rx="6" fill="url(#skinGrad)" stroke="${fs}" stroke-width="1.5"/>
<rect x="7" y="-36" width="13" height="42" rx="6" fill="url(#skinGrad)" stroke="${fs}" stroke-width="1.5"/>
<rect x="22" y="-30" width="12" height="38" rx="6" fill="url(#skinGrad)" stroke="${fs}" stroke-width="1.5"/>
<g transform="translate(-26 4) rotate(-30)"><rect x="-8" y="-14" width="14" height="26" rx="7" fill="url(#skinGrad)" stroke="${fs}" stroke-width="1.5"/></g>
</g>`;
  if (pose === 'point') return `<g>
<circle cx="0" cy="6" r="26" fill="url(#skinGrad)"/>
<circle cx="0" cy="6" r="26" fill="url(#skinHi)"/>
<rect x="6" y="-42" width="14" height="48" rx="7" fill="url(#skinGrad)" stroke="${fs}" stroke-width="1.5"/>
<path d="M -16 -2 Q -8 -8,0 -4" stroke="rgba(160,90,60,0.6)" stroke-width="2.5" fill="none" stroke-linecap="round"/>
<ellipse cx="-22" cy="6" rx="9" ry="13" fill="url(#skinGrad)" stroke="${fs}" stroke-width="1.5"/>
</g>`;
  if (pose === 'thumbs') return `<g>
<circle cx="0" cy="6" r="26" fill="url(#skinGrad)"/>
<circle cx="0" cy="6" r="26" fill="url(#skinHi)"/>
<g transform="translate(-4 -10) rotate(-15)"><rect x="-8" y="-32" width="16" height="38" rx="8" fill="url(#skinGrad)" stroke="${fs}" stroke-width="1.5"/></g>
<path d="M -14 -2 Q -4 -8,6 -2" stroke="rgba(160,90,60,0.55)" stroke-width="2.5" fill="none" stroke-linecap="round"/>
<path d="M -14 6 Q -2 10,12 6" stroke="rgba(160,90,60,0.5)" stroke-width="2.2" fill="none" stroke-linecap="round"/>
</g>`;
  if (pose === 'peace') return `<g>
<circle cx="0" cy="10" r="24" fill="url(#skinGrad)"/>
<circle cx="0" cy="10" r="24" fill="url(#skinHi)"/>
<g transform="translate(-2 -36) rotate(-8)"><rect x="-7" y="0" width="13" height="42" rx="6" fill="url(#skinGrad)" stroke="${fs}" stroke-width="1.5"/></g>
<g transform="translate(12 -36) rotate(8)"><rect x="-6" y="0" width="13" height="42" rx="6" fill="url(#skinGrad)" stroke="${fs}" stroke-width="1.5"/></g>
<ellipse cx="-20" cy="8" rx="8" ry="11" fill="url(#skinGrad)" stroke="${fs}" stroke-width="1.5"/>
</g>`;
  return `<g>
<circle cx="0" cy="0" r="28" fill="url(#skinGrad)"/>
<circle cx="0" cy="0" r="28" fill="url(#skinHi)"/>
<path d="M -18 -6 Q -10 -10,-2 -6" stroke="rgba(160,90,60,0.5)" stroke-width="2" fill="none" stroke-linecap="round"/>
<path d="M -2 -6 Q 6 -10,14 -6" stroke="rgba(160,90,60,0.5)" stroke-width="2" fill="none" stroke-linecap="round"/>
<ellipse cx="-22" cy="2" rx="8" ry="12" fill="url(#skinGrad)" stroke="rgba(120,70,50,0.4)" stroke-width="1.5"/>
</g>`;
}

function armStr(side: string, lift: number, swing: number, handPose: string | null): string {
  const flip = side === 'left' ? -1 : 1;
  const sx = 72, sy = -10;
  const ex = 72 + (130 + swing * 14 - 72) * lift;
  const ey = 122 + (-160 + Math.abs(swing) * 6 - 122) * lift;
  const mx = 118 + (112 - 118) * lift;
  const my = 28  + (-70 - 28) * lift;
  const ap = `M ${sx} ${sy} Q ${mx} ${my},${ex-8} ${ey-8} Q ${ex+8} ${ey+12},${ex+22} ${ey+6} Q ${ex+4} ${ey-14},${mx-18} ${my-6} Q ${sx-22} ${sy+30},${sx-18} ${sy+4} Z`;
  const rp = `M ${sx+44} ${sy+42} Q ${mx+8} ${my+4},${ex+16} ${ey-6}`;
  const ca = lift > 0.5 ? -10 + swing * 14 : 0;
  const pose = handPose ?? (lift > 0.55 ? 'open' : 'fist');
  return `<g transform="scale(${flip} 1)">
<path d="${ap}" fill="url(#suitGrad)"/>
<path d="${ap}" fill="url(#limbHi)"/>
<path d="${rp}" stroke="rgba(180,210,255,0.5)" stroke-width="3" fill="none" stroke-linecap="round"/>
<g transform="translate(${ex} ${ey}) rotate(${ca})">
  <path d="M -22 -10 Q 0 -16,22 -8 L 18 6 Q 0 0,-20 4 Z" fill="url(#capeGrad)"/>
</g>
<g transform="translate(${ex} ${ey}) rotate(${ca})">${handStr(pose)}</g>
</g>`;
}

function legStr(side: string): string {
  const flip = side === 'left' ? -1 : 1;
  return `<g transform="scale(${flip} 1)">
<path d="M 55 165 Q 62 220,55 270 Q 50 295,32 296 Q 16 290,14 268 Q 16 220,10 168 Z" fill="url(#suitGrad)"/>
<path d="M 55 165 Q 62 220,55 270 Q 50 295,32 296 Q 16 290,14 268 Q 16 220,10 168 Z" fill="url(#limbHi)"/>
<path d="M 60 270 Q 64 308,50 320 Q 28 326,8 320 Q 6 295,14 268 Z" fill="url(#bootGrad)"/>
<path d="M 62 268 Q 38 262,12 268" stroke="url(#accentGrad)" stroke-width="7" fill="none" stroke-linecap="round"/>
<path d="M 56 278 Q 52 300,42 315" stroke="rgba(255,200,180,0.5)" stroke-width="3" fill="none" stroke-linecap="round"/>
<ellipse cx="30" cy="322" rx="22" ry="3" fill="rgba(0,0,0,0.4)"/>
</g>`;
}

interface ArmProps {
  leftArmLift: number; leftArmSwing: number;
  rightArmLift: number; rightArmSwing: number;
  leftHandPose: string | null; rightHandPose: string | null;
}

function legSitStr(side: string): string {
  const flip = side === 'left' ? -1 : 1;
  return `<g transform="scale(${flip} 1)">
<path d="M 14 162 Q 14 155,78 155 Q 86 158,86 168 Q 86 178,78 180 Q 14 180,14 172 Z" fill="url(#suitGrad)"/>
<path d="M 14 162 Q 14 155,78 155 Q 86 158,86 168 Q 86 178,78 180 Q 14 180,14 172 Z" fill="url(#limbHi)"/>
<path d="M 70 165 Q 78 215,72 258 Q 68 280,52 282 Q 36 280,34 258 Q 30 215,40 165 Z" fill="url(#suitGrad)"/>
<path d="M 70 165 Q 78 215,72 258 Q 68 280,52 282 Q 36 280,34 258 Q 30 215,40 165 Z" fill="url(#limbHi)"/>
<path d="M 74 256 Q 78 290,62 300 Q 42 306,24 300 Q 22 278,34 256 Z" fill="url(#bootGrad)"/>
<path d="M 72 254 Q 50 248,26 254" stroke="url(#accentGrad)" stroke-width="7" fill="none" stroke-linecap="round"/>
<ellipse cx="50" cy="303" rx="20" ry="3" fill="rgba(0,0,0,0.4)"/>
</g>`;
}

function bodyStr(a: ArmProps, sitting = false): string {
  return `<g>
${sitting ? `${legSitStr('left')}${legSitStr('right')}` : `${legStr('left')}${legStr('right')}`}
<path d="M -78 -20 Q -88 60,-70 130 Q -40 165,0 168 Q 40 165,70 130 Q 88 60,78 -20 Q 40 -38,0 -38 Q -40 -38,-78 -20 Z" fill="url(#suitGrad)"/>
<path d="M -78 -20 Q -88 60,-70 130 Q -40 165,0 168 Q 40 165,70 130 Q 88 60,78 -20 Q 40 -38,0 -38 Q -40 -38,-78 -20 Z" fill="url(#suitHi)"/>
<path d="M 76 -16 Q 84 60,68 128" stroke="rgba(180,210,255,0.5)" stroke-width="4" fill="none" stroke-linecap="round"/>
<circle cx="0" cy="42" r="34" fill="url(#emblemGrad)"/>
<circle cx="0" cy="42" r="34" fill="none" stroke="url(#accentGrad)" stroke-width="6"/>
<circle cx="-10" cy="32" r="8" fill="rgba(255,255,255,0.5)"/>
<path d="M 0 22 L 12 42 L 0 62 L -12 42 Z" fill="url(#capeGrad)"/>
<path d="M 0 22 L 6 32 L 0 42 L -6 32 Z" fill="rgba(255,255,255,0.35)"/>
<rect x="-72" y="125" width="144" height="24" rx="6" fill="url(#accentGrad)"/>
<rect x="-72" y="125" width="144" height="6" fill="rgba(255,255,255,0.35)"/>
<rect x="-13" y="123" width="26" height="28" rx="3" fill="url(#emblemGrad)" stroke="#9C5614" stroke-width="2"/>
<rect x="-9" y="127" width="6" height="20" fill="rgba(255,255,255,0.4)"/>
${armStr('left', a.leftArmLift, a.leftArmSwing, a.leftHandPose)}
${armStr('right', a.rightArmLift, a.rightArmSwing, a.rightHandPose)}
</g>`;
}

function mouthStr(viseme: string, open: number, feminine: boolean): string {
  const presets: Record<string, { w: number; h: number; smile: number; lips: boolean; teeth: boolean }> = {
    closed: { w:18, h:0,  smile: 0,  lips:true,  teeth:false },
    rest:   { w:22, h:4,  smile: 6,  lips:false, teeth:false },
    M:      { w:18, h:1,  smile: 2,  lips:true,  teeth:false },
    A:      { w:22, h:18, smile: 4,  lips:false, teeth:true  },
    E:      { w:28, h:8,  smile: 6,  lips:false, teeth:true  },
    O:      { w:14, h:14, smile: 2,  lips:false, teeth:false },
    L:      { w:22, h:10, smile: 4,  lips:false, teeth:true  },
    sad:    { w:18, h:2,  smile:-8,  lips:true,  teeth:false },
  };
  const p = presets[viseme] ?? presets['rest'];
  const h = p.h * (0.4 + 0.6 * cc(open, 0, 1));
  const lc = feminine ? '#C13A4A' : '#5A2614';
  const lo = feminine ? '#8A1830' : '#5A1A0E';
  const ls = feminine ? 5 : 4;

  if (h < 1.5) {
    return `<path d="M ${-p.w} -68 Q 0 ${-68+p.smile},${p.w} -68" stroke="${lc}" stroke-width="${ls}" fill="none" stroke-linecap="round"/>`;
  }
  return `<g>
<ellipse cx="0" cy="-66" rx="${p.w}" ry="${h}" fill="#3A0E06"/>
${p.teeth ? `<rect x="${-p.w+3}" y="${-66-h+1}" width="${(p.w-3)*2}" height="${Math.min(5,h*0.4)}" fill="#FFF6E2" rx="1.5"/>` : ''}
${p.teeth && h > 6 ? `<ellipse cx="0" cy="${-66+h-3}" rx="${p.w-4}" ry="${Math.min(4,h*0.3)}" fill="#C2554A"/>` : ''}
<ellipse cx="0" cy="-66" rx="${p.w}" ry="${h}" fill="none" stroke="${lo}" stroke-width="${ls*0.7}"/>
<path d="M ${-p.w-2} -66 Q 0 ${-66+p.smile+h*0.2},${p.w+2} -66" stroke="${lc}" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.6"/>
</g>`;
}

interface HeadProps {
  blink: number; viseme: string; mouthOpen: number;
  expression: string; gender: string; browTilt: number;
  speaking?: boolean;
}

function headStr(p: HeadProps): string {
  const { blink, viseme, mouthOpen, expression, gender, browTilt, speaking } = p;
  const eyeH = 16 * (1 - blink);
  const fem = gender === 'female';

  let lbD = `M -36 ${-128+browTilt} Q -22 ${-134+browTilt},-8 ${-126+browTilt}`;
  let rbD = `M 8 ${-126+browTilt} Q 22 ${-134+browTilt},36 ${-128+browTilt}`;
  let mo: { viseme: string; open: number } | null = null;
  let es = 1, ba = 0, lw = false;

  if (expression === 'happy')     { lbD="M -36 -130 Q -22 -136,-8 -128"; rbD="M 8 -128 Q 22 -136,36 -130"; mo={viseme:'rest',open:0.3}; ba=0.5; }
  else if (expression==='surprised') { lbD="M -36 -134 Q -22 -142,-8 -134"; rbD="M 8 -134 Q 22 -142,36 -134"; mo={viseme:'O',open:1.0}; es=1.15; }
  else if (expression==='angry')   { lbD="M -36 -120 Q -22 -132,-8 -130"; rbD="M 8 -130 Q 22 -132,36 -120"; mo={viseme:'closed',open:0}; }
  else if (expression==='sad')     { lbD="M -36 -132 Q -22 -122,-8 -126"; rbD="M 8 -126 Q 22 -122,36 -132"; mo={viseme:'sad',open:0.2}; }
  else if (expression==='wink')    { lbD="M -36 -128 Q -22 -134,-8 -126"; rbD="M 8 -126 Q 22 -136,36 -130"; mo={viseme:'rest',open:0.4}; lw=true; ba=0.4; }
  else if (expression==='cool')    { lbD="M -36 -126 Q -22 -130,-8 -124"; rbD="M 8 -124 Q 22 -130,36 -126"; mo={viseme:'rest',open:0.2}; }

  const fv = (mo && !speaking) ? mo.viseme : viseme;
  const fo = (mo && !speaking) ? mo.open   : mouthOpen;

  return `<g>
<path d="M -22 -56 Q -24 -36,-18 -30 Q 0 -24,18 -30 Q 24 -36,22 -56 Z" fill="url(#skinGrad)"/>
${fem ? `<g><path d="M -78 -110 Q -90 -50,-76 30 Q -70 60,-54 60 Q -52 0,-68 -100 Z" fill="url(#hairGrad)"/><path d="M 78 -110 Q 90 -50,76 30 Q 70 60,54 60 Q 52 0,68 -100 Z" fill="url(#hairGrad)"/></g>` : ''}
<ellipse cx="0" cy="-104" rx="${fem?64:68}" ry="72" fill="url(#skinGrad)"/>
<ellipse cx="0" cy="-104" rx="${fem?64:68}" ry="72" fill="url(#skinHi)"/>
<ellipse cx="-36" cy="-78" rx="20" ry="14" fill="url(#cheekGlow)" opacity="${1+ba}"/>
<ellipse cx="36" cy="-78" rx="20" ry="14" fill="url(#cheekGlow)" opacity="${1+ba}"/>
<ellipse cx="0" cy="-52" rx="${fem?22:28}" ry="8" fill="rgba(180,110,80,0.25)"/>
<ellipse cx="-22" cy="-110" rx="16" ry="13" fill="rgba(120,70,50,0.15)"/>
<ellipse cx="22" cy="-110" rx="16" ry="13" fill="rgba(120,70,50,0.15)"/>
${!lw ? `<ellipse cx="-22" cy="-108" rx="${14*es}" ry="${eyeH*es}" fill="url(#eyeWhite)"/>` : ''}
<ellipse cx="22" cy="-108" rx="${14*es}" ry="${eyeH*es}" fill="url(#eyeWhite)"/>
${blink < 0.55 ? `
${!lw ? `<circle cx="-20" cy="-106" r="${9*es}" fill="url(#iris)"/><circle cx="-20" cy="-106" r="${5*es}" fill="#0A1530"/><ellipse cx="-23" cy="-110" rx="3.5" ry="4.5" fill="#FFFFFF"/><circle cx="-17" cy="-103" r="1.6" fill="rgba(255,255,255,0.7)"/>` : ''}
<circle cx="22" cy="-106" r="${9*es}" fill="url(#iris)"/>
<circle cx="22" cy="-106" r="${5*es}" fill="#0A1530"/>
<ellipse cx="19" cy="-110" rx="3.5" ry="4.5" fill="#FFFFFF"/>
<circle cx="25" cy="-103" r="1.6" fill="rgba(255,255,255,0.7)"/>
` : `
<path d="M -34 -108 Q -22 -100,-10 -108" stroke="#231308" stroke-width="3.5" stroke-linecap="round" fill="none"/>
<path d="M 10 -108 Q 22 -100,34 -108" stroke="#231308" stroke-width="3.5" stroke-linecap="round" fill="none"/>
`}
${lw && blink < 0.55 ? `<path d="M -34 -106 Q -22 -98,-10 -106" stroke="#231308" stroke-width="4" stroke-linecap="round" fill="none"/>` : ''}
${fem && blink < 0.55 ? `<g stroke="#231308" stroke-width="2.2" stroke-linecap="round" fill="none"><path d="M -34 -116 L -38 -120"/><path d="M -28 -120 L -30 -126"/><path d="M -22 -122 L -22 -128"/><path d="M -16 -120 L -14 -126"/><path d="M 16 -120 L 18 -126"/><path d="M 22 -122 L 22 -128"/><path d="M 28 -120 L 30 -126"/><path d="M 34 -116 L 38 -120"/></g>` : ''}
<path d="${lbD}" stroke="#2A1408" stroke-width="6" stroke-linecap="round" fill="none"/>
<path d="${rbD}" stroke="#2A1408" stroke-width="6" stroke-linecap="round" fill="none"/>
<ellipse cx="0" cy="-86" rx="6" ry="5" fill="rgba(200,130,100,0.6)"/>
<ellipse cx="-1" cy="-87" rx="2" ry="1.5" fill="rgba(255,255,255,0.55)"/>
${mouthStr(fv, fo, fem)}
${!fem
  ? `<path d="M -62 -126 Q -64 -150,-40 -156 Q -10 -160,30 -154 Q 60 -150,60 -120 Q 42 -136,16 -132 Q 0 -126,-16 -134 Q -40 -140,-62 -126 Z" fill="url(#hairGrad)"/>`
  : `<path d="M -64 -130 Q -68 -160,-30 -168 Q 0 -174,38 -168 Q 66 -160,64 -126 Q 50 -148,22 -144 Q 0 -138,-22 -146 Q -48 -150,-64 -130 Z" fill="url(#hairGrad)"/>`}
<path d="M -62 -130 Q -64 -178,-10 -184 Q 30 -188,56 -174 Q 64 -160,60 -130 Q 30 -140,0 -138 Q -34 -140,-62 -130 Z" fill="url(#capeGrad)"/>
<path d="M -62 -130 Q -64 -178,-10 -184 Q 30 -188,56 -174 Q 64 -160,60 -130 Q 30 -140,0 -138 Q -34 -140,-62 -130 Z" fill="url(#capHi)"/>
<path d="M -54 -158 Q 0 -178,54 -158" stroke="rgba(255,255,255,0.3)" stroke-width="2" fill="none" stroke-linecap="round"/>
<path d="M -78 -126 Q 0 -118,78 -130 Q 70 -114,0 -110 Q -70 -114,-78 -126 Z" fill="url(#bootGrad)"/>
<path d="M -76 -125 Q 0 -119,76 -128" stroke="rgba(255,255,255,0.25)" stroke-width="2" fill="none" stroke-linecap="round"/>
<ellipse cx="0" cy="-158" rx="28" ry="22" fill="url(#emblemGrad)" stroke="#9C5614" stroke-width="2.5"/>
<text x="0" y="-150" text-anchor="middle" font-family="'Arial Black',sans-serif" font-size="24" font-weight="800" fill="#9C1E18" letter-spacing="2">AFT</text>
<ellipse cx="-64" cy="-100" rx="8" ry="13" fill="url(#skinGrad)"/>
<ellipse cx="64" cy="-100" rx="8" ry="13" fill="url(#skinGrad)"/>
<ellipse cx="-64" cy="-98" rx="3" ry="6" fill="rgba(160,90,60,0.6)"/>
<ellipse cx="64" cy="-98" rx="3" ry="6" fill="rgba(160,90,60,0.6)"/>
${fem ? `<circle cx="-66" cy="-86" r="4" fill="url(#accentGrad)"/><circle cx="66" cy="-86" r="4" fill="url(#accentGrad)"/>` : ''}
</g>`;
}

function applyGesture(gesture: string, base: ArmProps): ArmProps {
  if (!gesture || gesture === 'auto' || gesture === 'idle') return base;
  if (gesture === 'wave')   return { ...base, rightArmLift:1.0,  rightArmSwing:base.rightArmSwing||0, rightHandPose:'wave' };
  if (gesture === 'point')  return { ...base, rightArmLift:0.7,  rightArmSwing:0, rightHandPose:'point' };
  if (gesture === 'thumbs') return { ...base, rightArmLift:0.55, rightArmSwing:0, rightHandPose:'thumbs' };
  if (gesture === 'peace')  return { ...base, rightArmLift:0.95, rightArmSwing:0, rightHandPose:'peace' };
  if (gesture === 'hips')   return { leftArmLift:0, leftArmSwing:0, rightArmLift:0, rightArmSwing:0, leftHandPose:'fist', rightHandPose:'fist' };
  if (gesture === 'flex')   return { leftArmLift:0.95, leftArmSwing:-0.3, rightArmLift:0.95, rightArmSwing:0.3, leftHandPose:'fist', rightHandPose:'fist' };
  if (gesture === 'open')   return { leftArmLift:0.7, leftArmSwing:-0.4, rightArmLift:0.7, rightArmSwing:0.4, leftHandPose:'open', rightHandPose:'open' };
  if (gesture === 'sit')    return { leftArmLift:0.12, leftArmSwing:-0.08, rightArmLift:0.12, rightArmSwing:0.08, leftHandPose:'fist', rightHandPose:'fist' };
  return base;
}

function propSvg(prop: string): string {
  switch (prop) {
    case 'bag':
      return `<g transform="translate(-112 174)">
<rect x="-24" y="-20" width="48" height="40" rx="7" fill="#7a3b10" stroke="#4a1e06" stroke-width="1.5"/>
<path d="M -16 -20 Q -20 -34,0 -36 Q 20 -34,16 -20" stroke="#4a1e06" stroke-width="3" fill="none" stroke-linecap="round"/>
<line x1="-24" y1="-4" x2="24" y2="-4" stroke="#c8900a" stroke-width="2"/>
<rect x="-14" y="4" width="28" height="16" rx="3" fill="none" stroke="#4a1e06" stroke-width="1.5"/>
</g>`;
    case 'ticket':
      return `<g transform="translate(110 52) rotate(-12)">
<rect x="-32" y="-15" width="64" height="30" rx="4" fill="#f8e040" stroke="#c0a000" stroke-width="1.5"/>
<line x1="10" y1="-15" x2="10" y2="15" stroke="#c0a000" stroke-width="1" stroke-dasharray="3,3"/>
<rect x="-22" y="-8" width="24" height="3" rx="1.5" fill="#c0a000" opacity="0.6"/>
<rect x="-22" y="-2" width="16" height="3" rx="1.5" fill="#c0a000" opacity="0.6"/>
<rect x="-22" y="4" width="20" height="3" rx="1.5" fill="#c0a000" opacity="0.6"/>
</g>`;
    case 'briefcase':
      return `<g transform="translate(110 178)">
<rect x="-26" y="-18" width="52" height="38" rx="5" fill="#23233a" stroke="#14142a" stroke-width="1.5"/>
<path d="M -13 -18 L -13 -25 Q -13 -29,-7 -29 L 7 -29 Q 13 -29,13 -25 L 13 -18" stroke="#40405a" stroke-width="2.5" fill="none" stroke-linecap="round"/>
<rect x="-7" y="-7" width="14" height="12" rx="2" fill="#d4a017"/>
<line x1="-26" y1="2" x2="26" y2="2" stroke="#14142a" stroke-width="1.5"/>
</g>`;
    case 'medical':
      return `<g transform="translate(120 6)">
<circle cx="0" cy="0" r="24" fill="#e8f8f4" stroke="#00a080" stroke-width="2"/>
<rect x="-5.5" y="-14" width="11" height="28" rx="3" fill="#00a080"/>
<rect x="-14" y="-5.5" width="28" height="11" rx="3" fill="#00a080"/>
</g>`;
    case 'gift':
      return `<g transform="translate(-104 182)">
<rect x="-24" y="-2" width="48" height="32" rx="4" fill="#e02858" stroke="#900828" stroke-width="1.5"/>
<rect x="-26" y="-13" width="52" height="15" rx="4" fill="#f04870" stroke="#900828" stroke-width="1.5"/>
<rect x="-4.5" y="-13" width="9" height="47" rx="2.5" fill="#f8d000" opacity="0.95"/>
<rect x="-26" y="-5" width="52" height="9" rx="2.5" fill="#f8d000" opacity="0.95"/>
<path d="M 0 -13 Q -16 -26,-12 -33 Q -8 -40,0 -32 Q 8 -40,12 -33 Q 16 -26,0 -13 Z" fill="#f8d000"/>
<circle cx="0" cy="-19" r="5" fill="#ffe040"/>
</g>`;
    default: return '';
  }
}

function propsStr(ps: string[]): string {
  return ps.map(propSvg).join('');
}

export function buildHeroSvg(props: HeroProps): string {
  const {
    rotation = 0, flutter = 0, billow = 0, blink = 0, bounce = 0,
    viseme = 'rest', mouthOpen = 0,
    leftArmLift = 0, leftArmSwing = 0, rightArmLift = 0, rightArmSwing = 0,
    outfit = 'Crimson', gender = 'male', expression = 'neutral', gesture = 'auto', browTilt = 0,
    props: scenePropsList = [], speaking = false,
  } = props;

  const arms = applyGesture(gesture, {
    leftArmLift, leftArmSwing, rightArmLift, rightArmSwing,
    leftHandPose: null, rightHandPose: null,
  });
  const sitting = gesture === 'sit';

  return `<svg viewBox="-160 -220 320 570" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" style="display:block;overflow:visible">
${heroDefs(outfit)}
<g transform="translate(0 ${bounce}) rotate(${rotation})">
${capeStr(flutter, billow)}
${bodyStr(arms, sitting)}
${headStr({ blink, viseme, mouthOpen, expression, gender, browTilt, speaking })}
${propsStr(scenePropsList)}
</g>
</svg>`;
}
