import * as THREE from 'three';
import type { PlayerId, SwitchSymbol } from './types';

export const STEP_H = 0.85;
export const TILE_BASE_DEPTH = 1.4;

export interface CharacterRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  headGroup: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  halo: THREE.Mesh;
  shadowDisc: THREE.Mesh;
}

export function createStoneTexture(
  baseHex: string,
  accentHex: string,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 128, 128);

  // Subtle chamfered stone tile border
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 120, 120);

  // Inner subtle speckles
  ctx.fillStyle = accentHex;
  ctx.globalAlpha = 0.22;
  for (let i = 0; i < 18; i++) {
    const rx = ((i * 37) % 108) + 10;
    const ry = ((i * 61) % 108) + 10;
    ctx.fillRect(rx, ry, 3, 3);
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createCrateTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#c88d55';
  ctx.fillRect(0, 0, 128, 128);

  // Wood planks
  ctx.strokeStyle = '#9c6635';
  ctx.lineWidth = 3;
  for (let y = 32; y < 128; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(128, y);
    ctx.stroke();
  }

  // Outer timber frame
  ctx.strokeStyle = '#7c4d25';
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, 114, 114);

  // Diagonal cross brace
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(16, 16);
  ctx.lineTo(112, 112);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createSymbolTexture(
  symbol: SwitchSymbol,
  colorHex: string,
  bgHex: string,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 128, 128);

  ctx.strokeStyle = colorHex;
  ctx.fillStyle = colorHex;
  ctx.lineWidth = 10;
  ctx.lineJoin = 'round';

  const cx = 64;
  const cy = 64;
  const r = 34;

  ctx.beginPath();
  if (symbol === 'circle') {
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
  } else if (symbol === 'diamond') {
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx + r, cy);
    ctx.lineTo(cx, cy + r);
    ctx.lineTo(cx - r, cy);
    ctx.closePath();
  } else if (symbol === 'triangle') {
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx + r, cy + r * 0.8);
    ctx.lineTo(cx - r, cy + r * 0.8);
    ctx.closePath();
  } else {
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i - Math.PI / 6;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
  grad.addColorStop(0, 'rgba(15, 23, 42, 0.45)');
  grad.addColorStop(0.6, 'rgba(15, 23, 42, 0.16)');
  grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createCharacterRig(
  playerId: PlayerId,
  shadowTex: THREE.Texture,
): CharacterRig {
  const isP1 = playerId === 1;
  const primaryColor = isP1 ? 0x2563eb : 0xea580c;
  const secondaryColor = isP1 ? 0x60a5fa : 0xfdba74;
  const darkTrim = isP1 ? 0x1e3a8a : 0x9a3412;
  const visorColor = 0x0f172a;
  const eyeColor = isP1 ? 0x7dd3fc : 0xfef08a;

  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const suitMat = new THREE.MeshStandardMaterial({
    color: primaryColor,
    roughness: 0.55,
    metalness: 0.08,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: secondaryColor,
    roughness: 0.35,
    metalness: 0.15,
  });
  const bootMat = new THREE.MeshStandardMaterial({
    color: darkTrim,
    roughness: 0.75,
    metalness: 0.1,
  });
  const visorMat = new THREE.MeshStandardMaterial({
    color: visorColor,
    roughness: 0.18,
    metalness: 0.45,
  });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: eyeColor,
    emissive: eyeColor,
    emissiveIntensity: 0.9,
    roughness: 0.2,
  });

  // Legs (pivot at hip y = 0.24)
  const makeLeg = (xOffset: number) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(xOffset, 0.24, 0);

    const upper = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.14, 0.14),
      suitMat,
    );
    upper.position.y = -0.07;
    upper.castShadow = true;
    legPivot.add(upper);

    const boot = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.11, 0.21),
      bootMat,
    );
    boot.position.set(0, -0.185, 0.03);
    boot.castShadow = true;
    legPivot.add(boot);

    return legPivot;
  };

  const leftLeg = makeLeg(-0.11);
  const rightLeg = makeLeg(0.11);
  bodyGroup.add(leftLeg, rightLeg);

  // Torso
  const torso = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 0.3, 0.28),
    suitMat,
  );
  torso.position.y = 0.39;
  torso.castShadow = true;
  torso.receiveShadow = true;
  bodyGroup.add(torso);

  // Belt / chest band
  const belt = new THREE.Mesh(
    new THREE.BoxGeometry(0.4, 0.06, 0.3),
    trimMat,
  );
  belt.position.y = 0.3;
  belt.castShadow = true;
  bodyGroup.add(belt);

  // Backpack
  const pack = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.24, 0.12),
    bootMat,
  );
  pack.position.set(0, 0.4, -0.18);
  pack.castShadow = true;
  bodyGroup.add(pack);

  const packLight = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.05, 0.03),
    eyeMat,
  );
  packLight.position.set(0, 0.46, -0.24);
  bodyGroup.add(packLight);

  // Arms (pivot at shoulder y = 0.5)
  const makeArm = (xOffset: number) => {
    const armPivot = new THREE.Group();
    armPivot.position.set(xOffset, 0.5, 0);
    const arm = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.23, 0.11),
      suitMat,
    );
    arm.position.y = -0.1;
    arm.castShadow = true;
    armPivot.add(arm);

    const glove = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.09, 0.12),
      trimMat,
    );
    glove.position.y = -0.22;
    glove.castShadow = true;
    armPivot.add(glove);
    return armPivot;
  };

  const leftArm = makeArm(-0.25);
  const rightArm = makeArm(0.25);
  bodyGroup.add(leftArm, rightArm);

  // Head
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.56, 0);
  bodyGroup.add(headGroup);

  const head = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.34, 0.36),
    suitMat,
  );
  head.position.y = 0.17;
  head.castShadow = true;
  head.receiveShadow = true;
  headGroup.add(head);

  const visor = new THREE.Mesh(
    new THREE.BoxGeometry(0.34, 0.18, 0.05),
    visorMat,
  );
  visor.position.set(0, 0.17, 0.17);
  headGroup.add(visor);

  const leftEye = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.07, 0.03),
    eyeMat,
  );
  leftEye.position.set(-0.08, 0.17, 0.195);
  const rightEye = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.07, 0.03),
    eyeMat,
  );
  rightEye.position.set(0.08, 0.17, 0.195);
  headGroup.add(leftEye, rightEye);

  if (isP1) {
    // Antenna for P1 (Biru)
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.025, 0.14, 8),
      bootMat,
    );
    stem.position.set(0, 0.4, 0);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 10), eyeMat);
    tip.position.set(0, 0.48, 0);
    headGroup.add(stem, tip);
  } else {
    // Cute twin ear-fins for P2 (Oranye)
    const earGeo = new THREE.BoxGeometry(0.08, 0.12, 0.1);
    const earL = new THREE.Mesh(earGeo, trimMat);
    earL.position.set(-0.16, 0.37, 0);
    earL.rotation.z = 0.22;
    const earR = new THREE.Mesh(earGeo, trimMat);
    earR.position.set(0.16, 0.37, 0);
    earR.rotation.z = -0.22;
    headGroup.add(earL, earR);
  }

  // Active character halo ring at feet
  const haloMat = new THREE.MeshBasicMaterial({
    color: isP1 ? 0x38bdf8 : 0xfb923c,
    transparent: true,
    opacity: 0.85,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const halo = new THREE.Mesh(
    new THREE.RingGeometry(0.32, 0.4, 24),
    haloMat,
  );
  halo.rotation.x = -Math.PI / 2;
  halo.position.y = 0.025;
  root.add(halo);

  // Soft contact shadow disc
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.7,
  });
  const shadowDisc = new THREE.Mesh(
    new THREE.PlaneGeometry(0.85, 0.85),
    shadowMat,
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.018;
  root.add(shadowDisc);

  return {
    root,
    bodyGroup,
    headGroup,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
    halo,
    shadowDisc,
  };
}

export function createCrateGroup(crateTex: THREE.Texture): THREE.Group {
  const group = new THREE.Group();

  const woodMat = new THREE.MeshStandardMaterial({
    map: crateTex,
    roughness: 0.82,
    metalness: 0.05,
  });
  const metalMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    roughness: 0.35,
    metalness: 0.65,
  });

  // Core crate cube (0.82 x 0.82 x 0.82) grounded at y=0
  const core = new THREE.Mesh(
    new THREE.BoxGeometry(0.82, 0.82, 0.82),
    woodMat,
  );
  core.position.y = 0.41;
  core.castShadow = true;
  core.receiveShadow = true;
  group.add(core);

  // Corner metal caps for multi-part silhouette & roughness contrast
  const capGeo = new THREE.BoxGeometry(0.14, 0.14, 0.14);
  const offsets = [-0.36, 0.36];
  for (const ox of offsets) {
    for (const oy of [0.07, 0.75]) {
      for (const oz of offsets) {
        const cap = new THREE.Mesh(capGeo, metalMat);
        cap.position.set(ox, oy, oz);
        cap.castShadow = true;
        group.add(cap);
      }
    }
  }

  return group;
}

export function createPortalGroup(
  playerId: PlayerId,
): { group: THREE.Group; ring: THREE.Mesh; core: THREE.Mesh; gem: THREE.Mesh } {
  const isP1 = playerId === 1;
  const accent = isP1 ? 0x2563eb : 0xea580c;
  const glow = isP1 ? 0x38bdf8 : 0xfb923c;

  const group = new THREE.Group();

  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.7,
    metalness: 0.2,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: accent,
    roughness: 0.3,
    metalness: 0.4,
  });
  const glowMat = new THREE.MeshStandardMaterial({
    color: glow,
    emissive: glow,
    emissiveIntensity: 0.9,
    roughness: 0.2,
    transparent: true,
    opacity: 0.82,
    side: THREE.DoubleSide,
  });

  // Base pad
  const pad = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.46, 0.08, 20),
    stoneMat,
  );
  pad.position.y = 0.04;
  pad.receiveShadow = true;
  group.add(pad);

  // Glowing ring on pad
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.35, 0.035, 8, 24),
    trimMat,
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.09;
  group.add(ring);

  // Twin arch pillars
  const pillarGeo = new THREE.BoxGeometry(0.1, 0.85, 0.12);
  const pLeft = new THREE.Mesh(pillarGeo, stoneMat);
  pLeft.position.set(-0.34, 0.44, 0);
  pLeft.castShadow = true;
  const pRight = new THREE.Mesh(pillarGeo, stoneMat);
  pRight.position.set(0.34, 0.44, 0);
  pRight.castShadow = true;

  const lintel = new THREE.Mesh(
    new THREE.BoxGeometry(0.84, 0.12, 0.16),
    trimMat,
  );
  lintel.position.set(0, 0.9, 0);
  lintel.castShadow = true;
  group.add(pLeft, pRight, lintel);

  // Shimmering portal curtain inside arch
  const core = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.74), glowMat);
  core.position.set(0, 0.47, 0);
  group.add(core);

  // Floating diamond indicator above arch
  const gem = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.12, 0),
    new THREE.MeshStandardMaterial({
      color: glow,
      emissive: glow,
      emissiveIntensity: 1.1,
      roughness: 0.15,
      metalness: 0.3,
    }),
  );
  gem.position.set(0, 1.22, 0);
  group.add(gem);

  return { group, ring, core, gem };
}

export function createFragileTexture(
  isSnow: boolean,
  isNight: boolean,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  const base = isSnow ? '#d4eeff' : isNight ? '#475569' : '#f1d3a8';
  const rim = isSnow ? '#7dd3fc' : isNight ? '#38bdf8' : '#d97706';
  const crack = isSnow ? '#0284c7' : isNight ? '#0f172a' : '#78350f';

  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 128, 128);

  // Dashed caution border
  ctx.strokeStyle = rim;
  ctx.lineWidth = 8;
  ctx.setLineDash([14, 10]);
  ctx.strokeRect(8, 8, 112, 112);
  ctx.setLineDash([]);

  // Crisp crack network across tile face
  ctx.strokeStyle = crack;
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(18, 22);
  ctx.lineTo(48, 52);
  ctx.lineTo(42, 74);
  ctx.lineTo(66, 68);
  ctx.lineTo(106, 104);
  ctx.moveTo(48, 52);
  ctx.lineTo(84, 34);
  ctx.lineTo(108, 18);
  ctx.moveTo(42, 74);
  ctx.lineTo(22, 108);
  ctx.moveTo(66, 68);
  ctx.lineTo(88, 72);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createTeleporterGroup(colorHex: string): {
  group: THREE.Group;
  core: THREE.Mesh;
  ringA: THREE.Mesh;
  ringB: THREE.Mesh;
} {
  const group = new THREE.Group();
  const color = new THREE.Color(colorHex);

  const baseMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.45,
    metalness: 0.55,
  });
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.46, 0.08, 16),
    baseMat,
  );
  base.position.y = 0.04;
  base.receiveShadow = true;
  base.castShadow = true;
  group.add(base);

  const rimMat = new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: 0.75,
    roughness: 0.25,
    metalness: 0.35,
  });
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(0.36, 0.035, 8, 20),
    rimMat,
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.085;
  group.add(rim);

  const coreMat = new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: 1.2,
    roughness: 0.15,
    transparent: true,
    opacity: 0.82,
  });
  const core = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.32, 0.025, 18),
    coreMat,
  );
  core.position.y = 0.08;
  group.add(core);

  const ringMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: color,
    emissiveIntensity: 1.15,
    roughness: 0.2,
    transparent: true,
    opacity: 0.78,
  });
  const ringA = new THREE.Mesh(
    new THREE.TorusGeometry(0.28, 0.018, 6, 18),
    ringMat,
  );
  ringA.rotation.x = Math.PI / 2;
  ringA.position.y = 0.26;
  group.add(ringA);

  const ringB = new THREE.Mesh(
    new THREE.TorusGeometry(0.2, 0.016, 6, 16),
    ringMat,
  );
  ringB.rotation.x = Math.PI / 2;
  ringB.position.y = 0.44;
  group.add(ringB);

  return { group, core, ringA, ringB };
}

export function createCheckpointGroup(): {
  group: THREE.Group;
  ring: THREE.Mesh;
  flag: THREE.Mesh;
  orb: THREE.Mesh;
} {
  const group = new THREE.Group();

  const padMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.55,
    metalness: 0.35,
  });
  const pad = new THREE.Mesh(
    new THREE.CylinderGeometry(0.4, 0.44, 0.06, 16),
    padMat,
  );
  pad.position.y = 0.03;
  pad.receiveShadow = true;
  group.add(pad);

  const ringMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    emissive: 0x10b981,
    emissiveIntensity: 0.18,
    roughness: 0.3,
    metalness: 0.25,
  });
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.34, 0.03, 8, 20),
    ringMat,
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.065;
  group.add(ring);

  const poleMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.35,
    metalness: 0.6,
  });
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.034, 1.05, 8),
    poleMat,
  );
  pole.position.set(-0.22, 0.55, -0.22);
  pole.castShadow = true;
  group.add(pole);

  const flagMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    emissive: 0x10b981,
    emissiveIntensity: 0.12,
    roughness: 0.4,
    side: THREE.DoubleSide,
  });
  const flag = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.22, 0.028), flagMat);
  flag.position.set(-0.04, 0.52, -0.22);
  flag.castShadow = true;
  group.add(flag);

  const orbMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    emissive: 0x34d399,
    emissiveIntensity: 0.15,
    roughness: 0.2,
    metalness: 0.3,
  });
  const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), orbMat);
  orb.position.set(-0.22, 1.14, -0.22);
  group.add(orb);

  return { group, ring, flag, orb };
}


