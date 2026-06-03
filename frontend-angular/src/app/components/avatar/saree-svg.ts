export interface SareeSvgProps {
  flutter?: number; billow?: number; bounce?: number;
  blink?: number; viseme?: string; mouthOpen?: number;
  rightArmLift?: number; rightArmSwing?: number;
  expression?: string; browTilt?: number; speaking?: boolean;
}

export function buildSareeSvg({
  flutter = 0, billow = 0, bounce = 0,
  blink = 0, viseme = 'rest', mouthOpen = 0,
  rightArmLift = 0, rightArmSwing = 0,
  expression = 'happy', browTilt = 0,
}: SareeSvgProps): string {
  const by = bounce;
  const skin = '#C68642'; const skinDk = '#9B5E2A'; const skinLt = '#E8A87A';
  const sRed = '#8B1A38'; const sRedDk = '#560E20'; const sRedLt = '#C02848';
  const gold = '#D4AF37'; const goldDk = '#9C8010'; const goldLt = '#F8DC60';
  const blouse = '#6B0F28';
  const hair = '#1A0A02';
  const hs = Math.sin(flutter * Math.PI * 2) * 3;
  const hw = Math.sin(flutter * Math.PI * 2 + 0.5) * 5;
  const eyeH = 9 * (1 - blink);

  // brows
  let lBY = browTilt, rBY = browTilt, lBT = 0, rBT = 0;
  if (expression === 'happy' || expression === 'cool' || expression === 'wink') { lBY -= 2; rBY -= 2; }
  if (expression === 'surprised') { lBY -= 7; rBY -= 7; }
  if (expression === 'angry') { lBY += 4; lBT = 8; rBT = -8; }
  if (expression === 'sad') { lBY += 3; rBY += 3; lBT = -5; rBT = 5; }

  // mouth
  let mouth = '';
  const my = -158 + by;
  if (mouthOpen > 0.35) {
    mouth = `<ellipse cx="0" cy="${my+4}" rx="13" ry="${6+mouthOpen*7}" fill="#3A0A0A"/>
<path d="M -13 ${my} Q 0 ${my-4},13 ${my}" stroke="${skin}" stroke-width="2" fill="none"/>`;
  } else if (expression === 'happy' || expression === 'cool') {
    mouth = `<path d="M -13 ${my} Q 0 ${my+9},13 ${my}" stroke="#8B2030" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  } else if (expression === 'sad') {
    mouth = `<path d="M -11 ${my+6} Q 0 ${my},11 ${my+6}" stroke="#8B2030" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
  } else if (expression === 'surprised') {
    mouth = `<ellipse cx="0" cy="${my+4}" rx="8" ry="10" fill="#3A0A0A"/>`;
  } else {
    mouth = `<path d="M -10 ${my+2} Q 0 ${my+7},10 ${my+2}" stroke="#8B2030" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
  }

  const armAngle = -(rightArmLift * 60) + (rightArmSwing * 30);
  const pleats = [-28, -14, 0, 14, 28].map(px =>
    `<line x1="${px}" y1="${22+by}" x2="${px - 4}" y2="${218+by}" stroke="rgba(255,255,255,0.16)" stroke-width="2.5"/>`
  ).join('');
  const hemW = Math.sin(flutter * Math.PI * 2) * billow * 5;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-160 -285 320 570" preserveAspectRatio="xMidYMid meet">
<defs>
  <linearGradient id="sG" x1="0.1" y1="0" x2="0.9" y2="1">
    <stop offset="0%" stop-color="${sRedLt}"/><stop offset="40%" stop-color="${sRed}"/><stop offset="100%" stop-color="${sRedDk}"/>
  </linearGradient>
  <radialGradient id="sH" cx="0.3" cy="0.2" r="0.65">
    <stop offset="0%" stop-color="rgba(255,255,255,0.3)"/><stop offset="100%" stop-color="rgba(0,0,0,0)"/>
  </radialGradient>
  <linearGradient id="gG" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="${goldLt}"/><stop offset="50%" stop-color="${gold}"/><stop offset="100%" stop-color="${goldDk}"/>
  </linearGradient>
  <radialGradient id="sk" cx="0.42" cy="0.3" r="0.65">
    <stop offset="0%" stop-color="${skinLt}"/><stop offset="50%" stop-color="${skin}"/><stop offset="100%" stop-color="${skinDk}"/>
  </radialGradient>
  <radialGradient id="skH" cx="0.38" cy="0.22" r="0.38">
    <stop offset="0%" stop-color="rgba(255,255,255,0.5)"/><stop offset="100%" stop-color="rgba(255,255,255,0)"/>
  </radialGradient>
  <radialGradient id="blush" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0%" stop-color="rgba(210,90,70,0.45)"/><stop offset="100%" stop-color="rgba(210,90,70,0)"/>
  </radialGradient>
  <radialGradient id="hairG" cx="0.35" cy="0.3" r="0.6">
    <stop offset="0%" stop-color="#4A2010"/><stop offset="60%" stop-color="${hair}"/><stop offset="100%" stop-color="#0A0402"/>
  </radialGradient>
  <radialGradient id="iris" cx="0.4" cy="0.35" r="0.5">
    <stop offset="0%" stop-color="#5A2A10"/><stop offset="60%" stop-color="#2A0E06"/><stop offset="100%" stop-color="#0A0402"/>
  </radialGradient>
</defs>

<!-- pallu behind body -->
<path d="M -54 -88 C -88 -38,-98 42,-86 142 C -80 178,-74 208,-68 218" transform="translate(0 ${by})"
  stroke="url(#sG)" stroke-width="40" fill="none" stroke-linecap="round" opacity="0.88"/>
<path d="M -54 -88 C -88 -38,-98 42,-86 142 C -80 178,-74 208,-68 218" transform="translate(${hw*0.3} ${by})"
  stroke="${gold}" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.75"/>

<!-- left arm + bangles -->
<g transform="translate(0 ${by})">
  <rect x="-92" y="-70" width="26" height="72" rx="13" fill="url(#sk)" transform="rotate(13,-79,-70)"/>
  <ellipse cx="-80" cy="-10" rx="13" ry="5" fill="none" stroke="${gold}" stroke-width="4"/>
  <ellipse cx="-80" cy="-2"  rx="13" ry="5" fill="none" stroke="${sRed}" stroke-width="3"/>
  <ellipse cx="-82" cy="10"  rx="13" ry="11" fill="url(#sk)"/>
</g>

<!-- saree body -->
<g transform="translate(0 ${by})">
  <path d="M -67 20 C -72 80,-72 158,-64 ${218+hemW} L 64 ${218-hemW} C 72 158,72 80,67 20 Z" fill="url(#sG)"/>
  <path d="M -67 20 C -72 80,-72 158,-64 ${218+hemW} L 64 ${218-hemW} C 72 158,72 80,67 20 Z" fill="url(#sH)"/>
  ${pleats}
  <path d="M -64 ${218+hemW} Q 0 ${213+hemW*0.5},64 ${218-hemW}" stroke="${gold}" stroke-width="10" fill="none"/>
  <path d="M -64 ${218+hemW} Q 0 ${213+hemW*0.5},64 ${218-hemW}" stroke="rgba(255,255,255,0.35)" stroke-width="3" fill="none"/>
  <path d="M -67 22 Q 0 18,67 22" stroke="${gold}" stroke-width="6" fill="none"/>
</g>

<!-- blouse -->
<g transform="translate(0 ${by})">
  <path d="M -57 -93 C -67 -60,-67 -18,-53 22 L 53 22 C 67 -18,67 -60,57 -93 Z" fill="${blouse}"/>
  <path d="M -57 -93 C -67 -60,-67 -18,-53 22 L 53 22 C 67 -18,67 -60,57 -93 Z" fill="url(#sH)" opacity="0.35"/>
  <path d="M -26 -86 Q 0 -76,26 -86" stroke="${gold}" stroke-width="2.5" fill="none"/>
</g>

<!-- right arm animated -->
<g transform="translate(0 ${by})">
  <g transform="translate(72,-53) rotate(${armAngle})">
    <rect x="-13" y="-8" width="26" height="68" rx="13" fill="url(#sk)"/>
    <ellipse cx="0" cy="54" rx="13" ry="5" fill="none" stroke="${gold}" stroke-width="4"/>
    <ellipse cx="0" cy="61" rx="13" ry="5" fill="none" stroke="${sRed}" stroke-width="3"/>
    <ellipse cx="0" cy="74" rx="13" ry="11" fill="url(#sk)"/>
  </g>
</g>

<!-- neck + necklace -->
<g transform="translate(0 ${by})">
  <rect x="-13" y="-126" width="26" height="36" rx="11" fill="url(#sk)"/>
  <rect x="-13" y="-126" width="26" height="36" rx="11" fill="url(#skH)" opacity="0.5"/>
  <path d="M -26 -103 Q 0 -89,26 -103" stroke="${gold}" stroke-width="2.5" fill="none"/>
  <circle cx="0" cy="-89" r="5" fill="${gold}"/>
  <circle cx="-13" cy="-95" r="3" fill="${goldDk}"/>
  <circle cx="13" cy="-95" r="3" fill="${goldDk}"/>
</g>

<!-- face -->
<g transform="translate(0 ${by})">
  <ellipse cx="2" cy="-172" rx="52" ry="58" fill="rgba(60,20,0,0.18)"/>
  <ellipse cx="0" cy="-175" rx="52" ry="58" fill="url(#sk)"/>
  <ellipse cx="0" cy="-175" rx="52" ry="58" fill="url(#skH)"/>
  <ellipse cx="-32" cy="-163" rx="17" ry="13" fill="url(#blush)"/>
  <ellipse cx="32"  cy="-163" rx="17" ry="13" fill="url(#blush)"/>
  <!-- brows -->
  <path d="M ${-32+lBT} ${-205+lBY} Q -16 ${-210+lBY},-4 ${-205+lBY}" stroke="${hair}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  <path d="M 4 ${-205+rBY} Q 16 ${-210+rBY},${32-rBT} ${-205+rBY}" stroke="${hair}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  <!-- left eye -->
  <ellipse cx="-22" cy="-190" rx="15" ry="${eyeH}" fill="white"/>
  <ellipse cx="-22" cy="-190" rx="10" ry="${eyeH*0.86}" fill="url(#iris)"/>
  <ellipse cx="-20" cy="-192" rx="5"  ry="${Math.max(1,eyeH*0.48)}" fill="#0A0402"/>
  <ellipse cx="-18" cy="-194" rx="3"  ry="2" fill="rgba(255,255,255,0.65)"/>
  <path d="M -38 -190 Q -22 ${-194+eyeH*0.28},-6 -190" stroke="${hair}" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.65"/>
  <!-- right eye -->
  <ellipse cx="22"  cy="-190" rx="15" ry="${eyeH}" fill="white"/>
  <ellipse cx="22"  cy="-190" rx="10" ry="${eyeH*0.86}" fill="url(#iris)"/>
  <ellipse cx="24"  cy="-192" rx="5"  ry="${Math.max(1,eyeH*0.48)}" fill="#0A0402"/>
  <ellipse cx="26"  cy="-194" rx="3"  ry="2" fill="rgba(255,255,255,0.65)"/>
  <path d="M 6 -190 Q 22 ${-194+eyeH*0.28},38 -190" stroke="${hair}" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.65"/>
  <!-- nose -->
  <path d="M -4 -180 C -7 -170,-7 -164,-4 -162 Q 0 -158,4 -162 C 7 -164,7 -170,4 -180" stroke="rgba(120,60,30,0.35)" stroke-width="1.5" fill="none"/>
  <!-- mouth -->
  ${mouth}
  <!-- bindi -->
  <circle cx="0" cy="-208" r="5.5" fill="#CC0000"/>
  <circle cx="0" cy="-208" r="3.5" fill="#FF5555"/>
  <path d="M -9 -208 L -5.5 -208" stroke="#CC0000" stroke-width="1.5"/>
  <path d="M 5.5 -208 L 9 -208" stroke="#CC0000" stroke-width="1.5"/>
  <!-- left earring jhumka -->
  <ellipse cx="-52" cy="-180" rx="7" ry="4" fill="${gold}"/>
  <path d="M -59 -180 Q -56 -168,-52 -166 Q -48 -168,-45 -180" stroke="${gold}" stroke-width="2.5" fill="${goldDk}"/>
  <circle cx="-52" cy="-165" r="5" fill="${gold}"/>
  <circle cx="-52" cy="-165" r="3" fill="${goldLt}"/>
  <!-- right earring jhumka -->
  <ellipse cx="52" cy="-180" rx="7" ry="4" fill="${gold}"/>
  <path d="M 45 -180 Q 48 -168,52 -166 Q 56 -168,59 -180" stroke="${gold}" stroke-width="2.5" fill="${goldDk}"/>
  <circle cx="52" cy="-165" r="5" fill="${gold}"/>
  <circle cx="52" cy="-165" r="3" fill="${goldLt}"/>
</g>

<!-- hair -->
<g transform="translate(${hs} ${by})">
  <path d="M -38 -218 C -46 -175,-50 -138,-44 -98" stroke="${hair}" stroke-width="14" fill="none" stroke-linecap="round"/>
  <path d="M 38  -218 C 46  -175,50  -138,44  -98" stroke="${hair}" stroke-width="14" fill="none" stroke-linecap="round"/>
  <!-- bun (juda) -->
  <ellipse cx="0" cy="-242" rx="37" ry="28" fill="url(#hairG)"/>
  <ellipse cx="0" cy="-242" rx="37" ry="28" fill="rgba(255,255,255,0.07)"/>
  <ellipse cx="0" cy="-242" rx="20" ry="14" fill="none" stroke="${gold}" stroke-width="1.5" opacity="0.6"/>
  <!-- hair pin flower -->
  <circle cx="14" cy="-250" r="6" fill="${gold}"/>
  <circle cx="14" cy="-250" r="3.5" fill="${sRed}"/>
  <!-- hair highlight -->
  <path d="M -8 -265 C -4 -253,4 -246,8 -256" stroke="rgba(160,80,40,0.55)" stroke-width="3" fill="none"/>
</g>

<!-- feet -->
<g transform="translate(0 ${by})">
  <ellipse cx="-18" cy="230" rx="14" ry="20" fill="url(#sk)"/>
  <ellipse cx="18"  cy="230" rx="14" ry="20" fill="url(#sk)"/>
  <path d="M -27 240 Q -18 248,-9 240"  stroke="${gold}" stroke-width="2.5" fill="none"/>
  <path d="M 9  240 Q 18  248,27  240" stroke="${gold}" stroke-width="2.5" fill="none"/>
</g>
</svg>`;
}
