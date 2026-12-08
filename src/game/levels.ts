import type { LevelDef, TileDef } from './types';

function rectTiles(
  xMin: number,
  xMax: number,
  zMin: number,
  zMax: number,
  h: number,
  kind: 'normal' | 'wall' | 'fragile' = 'normal',
): TileDef[] {
  const out: TileDef[] = [];
  for (let x = xMin; x <= xMax; x++) {
    for (let z = zMin; z <= zMax; z++) {
      out.push({ x, z, h, kind });
    }
  }
  return out;
}

function excludeTiles(
  tiles: TileDef[],
  excludes: Array<{ x: number; z: number }>,
): TileDef[] {
  return tiles.filter(
    (t) => !excludes.some((e) => e.x === t.x && e.z === t.z),
  );
}

export const LEVELS: LevelDef[] = [
  // LEVEL 1: Langkah Pertama (Bridge + Fragile Path + Timed Sprint · 2 Checkpoints)
  {
    id: 1,
    title: 'Langkah Pertama',
    subtitle: 'Jembatan, lantai rapuh & tombol timer · 2 Checkpoint',
    hint: 'CP1: Buka jembatan pertama dan kunci kristal biru. CP2: Lari cepat melewati jembatan rapuh. Akhir: Injak tombol timer ungu (atau lompati batu loncatan selatan) menuju portal!',
    theme: 'day',
    p1Spawn: { x: 1, z: 1, h: 0 },
    p2Spawn: { x: 1, z: 3, h: 0 },
    tiles: [
      // Stage 1: Start & CP1 island
      ...rectTiles(0, 3, 0, 4, 0),
      ...rectTiles(7, 10, 0, 4, 0),
      // Stage 2: Twin fragile bridges -> CP2 island with h=1 east step
      ...rectTiles(11, 13, 1, 1, 0, 'fragile').map((t) => ({ ...t, breakDelay: 1.05 })),
      ...rectTiles(11, 13, 3, 3, 0, 'fragile').map((t) => ({ ...t, breakDelay: 1.05 })),
      ...rectTiles(14, 15, 0, 4, 0),
      ...rectTiles(16, 16, 0, 4, 1),
      // Stage 3: Optional parkour stone + Goal island (h=1)
      { x: 18, z: 4, h: 1 },
      ...rectTiles(20, 22, 0, 4, 1),
    ],
    checkpoints: [
      {
        id: 'cp1_1',
        x: 9,
        z: 2,
        h: 0,
        p1Respawn: { x: 9, z: 1, h: 0 },
        p2Respawn: { x: 9, z: 3, h: 0 },
      },
      {
        id: 'cp1_2',
        x: 15,
        z: 2,
        h: 0,
        p1Respawn: { x: 15, z: 1, h: 0 },
        p2Respawn: { x: 15, z: 3, h: 0 },
      },
    ],
    switches: [
      {
        id: 'sw1',
        x: 2,
        z: 1,
        h: 0,
        mode: 'hold',
        color: '#f59e0b',
        symbol: 'circle',
      },
      {
        id: 'sw2',
        x: 8,
        z: 1,
        h: 0,
        mode: 'latch',
        color: '#06b6d4',
        symbol: 'diamond',
      },
      {
        id: 'sw1_timed',
        x: 16,
        z: 1,
        h: 1,
        mode: 'timed',
        duration: 7.5,
        color: '#8b5cf6',
        symbol: 'triangle',
      },
    ],
    bridges: [
      {
        id: 'br1',
        tiles: [
          { x: 4, z: 2, h: 0 },
          { x: 5, z: 2, h: 0 },
          { x: 6, z: 2, h: 0 },
        ],
        linkedSwitchIds: ['sw1', 'sw2'],
        color: '#f59e0b',
        symbol: 'circle',
      },
      {
        id: 'br1_final',
        tiles: [
          { x: 17, z: 2, h: 1 },
          { x: 18, z: 2, h: 1 },
          { x: 19, z: 2, h: 1 },
        ],
        linkedSwitchIds: ['sw1_timed'],
        color: '#8b5cf6',
        symbol: 'triangle',
      },
    ],
    gates: [],
    elevators: [],
    crates: [],
    portals: [
      { playerId: 1, x: 21, z: 1, h: 1 },
      { playerId: 2, x: 21, z: 3, h: 1 },
    ],
  },

  // LEVEL 2: Kotak & Gerbang (Crate Climb + Warp Bridge + Fragile Gate Sprint · 2 Checkpoints)
  {
    id: 2,
    title: 'Kotak & Gerbang',
    subtitle: 'Kotak, portal warp, lantai rapuh & gerbang · 2 Checkpoint',
    hint: 'CP1: Dorong kotak ke tombol oranye & panjat tebing. CP2: Masuk warp biru muda untuk kunci jembatan tengah. Akhir: Dorong kotak ke tombol pink, lari lewati lantai retak, lalu buka gerbang timer ungu!',
    theme: 'day',
    p1Spawn: { x: 1, z: 1, h: 0 },
    p2Spawn: { x: 1, z: 3, h: 0 },
    tiles: [
      // Stage 1: Original crate-on-switch + gate + climb
      ...rectTiles(0, 4, 0, 4, 0),
      { x: 5, z: 0, h: 3, kind: 'wall' },
      { x: 5, z: 1, h: 3, kind: 'wall' },
      { x: 5, z: 2, h: 0 },
      { x: 5, z: 3, h: 3, kind: 'wall' },
      { x: 5, z: 4, h: 3, kind: 'wall' },
      ...rectTiles(6, 7, 0, 4, 0),
      // Upper terrace with CP1 (h=2)
      ...rectTiles(8, 11, 0, 4, 2),
      // Stage 2: Island 3 with CP2 & crate c3 (h=2)
      ...rectTiles(14, 17, 0, 4, 2),
      // Separating wall at x=18 with gate2_B at z=2
      { x: 18, z: 0, h: 4, kind: 'wall' },
      { x: 18, z: 1, h: 4, kind: 'wall' },
      { x: 18, z: 2, h: 2 },
      { x: 18, z: 3, h: 4, kind: 'wall' },
      { x: 18, z: 4, h: 4, kind: 'wall' },
      // Stage 3: Fragile corridor x=19..20
      ...rectTiles(19, 20, 1, 3, 2, 'fragile').map((t) => ({ ...t, breakDelay: 1.0 })),
      // Final terrace (h=2) with enclosed Portal 2 at (23, 4)
      ...excludeTiles(rectTiles(21, 23, 0, 4, 2), [
        { x: 22, z: 3 },
        { x: 23, z: 3 },
      ]),
      { x: 22, z: 3, h: 4, kind: 'wall' },
      { x: 23, z: 3, h: 4, kind: 'wall' },
    ],
    checkpoints: [
      {
        id: 'cp2_1',
        x: 10,
        z: 2,
        h: 2,
        p1Respawn: { x: 9, z: 1, h: 2 },
        p2Respawn: { x: 9, z: 3, h: 2 },
      },
      {
        id: 'cp2_2',
        x: 16,
        z: 2,
        h: 2,
        p1Respawn: { x: 16, z: 1, h: 2 },
        p2Respawn: { x: 16, z: 3, h: 2 },
      },
    ],
    teleporters: [
      { id: 'tp2_A1', pairId: 'L2A', x: 10, z: 0, h: 2, color: '#06b6d4' },
      { id: 'tp2_A2', pairId: 'L2A', x: 14, z: 0, h: 2, color: '#06b6d4' },
    ],
    switches: [
      {
        id: 'swA',
        x: 3,
        z: 4,
        h: 0,
        mode: 'hold',
        color: '#f59e0b',
        symbol: 'circle',
      },
      {
        id: 'sw2_latch',
        x: 15,
        z: 0,
        h: 2,
        mode: 'latch',
        color: '#06b6d4',
        symbol: 'diamond',
      },
      {
        id: 'sw2_pink',
        x: 16,
        z: 4,
        h: 2,
        mode: 'hold',
        color: '#ec4899',
        symbol: 'hex',
      },
      {
        id: 'swB',
        x: 21,
        z: 1,
        h: 2,
        mode: 'timed',
        duration: 7.5,
        color: '#8b5cf6',
        symbol: 'triangle',
      },
    ],
    bridges: [
      {
        id: 'br2_mid',
        tiles: [
          { x: 12, z: 2, h: 2 },
          { x: 13, z: 2, h: 2 },
        ],
        linkedSwitchIds: ['sw2_latch'],
        color: '#06b6d4',
        symbol: 'diamond',
      },
    ],
    gates: [
      {
        id: 'gateA',
        x: 5,
        z: 2,
        h: 0,
        linkedSwitchIds: ['swA'],
        color: '#f59e0b',
        symbol: 'circle',
      },
      {
        id: 'gate2_B',
        x: 18,
        z: 2,
        h: 2,
        linkedSwitchIds: ['sw2_pink'],
        color: '#ec4899',
        symbol: 'hex',
      },
      {
        id: 'gateB',
        x: 22,
        z: 4,
        h: 2,
        linkedSwitchIds: ['swB'],
        color: '#8b5cf6',
        symbol: 'triangle',
      },
    ],
    elevators: [],
    crates: [
      { id: 'c1', x: 2, z: 2, h: 0 },
      { id: 'c2', x: 6, z: 2, h: 0 },
      { id: 'c3', x: 15, z: 2, h: 2 },
    ],
    portals: [
      { playerId: 1, x: 22, z: 1, h: 2 },
      { playerId: 2, x: 23, z: 4, h: 2 },
    ],
  },

  // LEVEL 3: Lift Awan (Lift + Fragile Sky Bridge + High Summit Lift · 2 Checkpoints)
  {
    id: 3,
    title: 'Lift Awan',
    subtitle: 'Lift kembar, jembatan rapuh & puncak senja · 2 Checkpoint',
    hint: 'CP1: Angkat Oranye lewat lift kanan lalu aktifkan kristal biru agar Biru menyeberang. CP2: Lari lewati jembatan rapuh. Akhir: Tekan tombol timer ungu untuk naik lift kedua ke puncak senja!',
    theme: 'sunset',
    p1Spawn: { x: 1, z: 1, h: 0 },
    p2Spawn: { x: 10, z: 4, h: 0 },
    tiles: [
      // Stage 1: West cliff -> Center island -> East lift & CP1 tower
      ...rectTiles(0, 3, 0, 4, 0),
      ...rectTiles(4, 5, 1, 3, 2),
      ...excludeTiles(rectTiles(9, 11, 2, 4, 0), [{ x: 9, z: 2 }]),
      ...rectTiles(10, 11, 0, 2, 2),
      // Stage 2: Fragile sunset bridge -> Sky Island 2 (CP2)
      ...rectTiles(12, 14, 1, 2, 2, 'fragile').map((t) => ({ ...t, breakDelay: 1.0 })),
      ...rectTiles(15, 17, 0, 3, 2),
      // Stage 3: High Sunset Summit (h=4) -> Fragile gap -> Goal Peak
      ...rectTiles(19, 20, 0, 3, 4),
      ...rectTiles(21, 21, 1, 3, 4, 'fragile').map((t) => ({ ...t, breakDelay: 0.95 })),
      ...rectTiles(22, 23, 1, 3, 4),
    ],
    checkpoints: [
      {
        id: 'cp3_1',
        x: 11,
        z: 1,
        h: 2,
        p1Respawn: { x: 10, z: 1, h: 2 },
        p2Respawn: { x: 11, z: 2, h: 2 },
      },
      {
        id: 'cp3_2',
        x: 16,
        z: 1,
        h: 2,
        p1Respawn: { x: 15, z: 1, h: 2 },
        p2Respawn: { x: 16, z: 2, h: 2 },
      },
    ],
    switches: [
      {
        id: 'swLift',
        x: 1,
        z: 4,
        h: 0,
        mode: 'hold',
        color: '#f59e0b',
        symbol: 'circle',
      },
      {
        id: 'swSky',
        x: 11,
        z: 0,
        h: 2,
        mode: 'latch',
        color: '#06b6d4',
        symbol: 'diamond',
      },
      {
        id: 'swSkyLift2',
        x: 16,
        z: 0,
        h: 2,
        mode: 'timed',
        duration: 7.5,
        color: '#8b5cf6',
        symbol: 'triangle',
      },
      {
        id: 'swSummitStair',
        x: 20,
        z: 0,
        h: 4,
        mode: 'latch',
        color: '#ec4899',
        symbol: 'hex',
      },
    ],
    bridges: [
      {
        id: 'westStair',
        tiles: [
          { x: 2, z: 2, h: 1 },
          { x: 3, z: 2, h: 2 },
        ],
        linkedSwitchIds: ['swSky'],
        color: '#06b6d4',
        symbol: 'diamond',
      },
      {
        id: 'eastSkyBridge',
        tiles: [
          { x: 9, z: 1, h: 2 },
          { x: 8, z: 1, h: 2 },
          { x: 7, z: 1, h: 2 },
          { x: 6, z: 1, h: 2 },
        ],
        linkedSwitchIds: ['swSky'],
        color: '#06b6d4',
        symbol: 'diamond',
      },
      {
        id: 'brSummitStair',
        tiles: [{ x: 18, z: 0, h: 3 }],
        linkedSwitchIds: ['swSummitStair'],
        color: '#ec4899',
        symbol: 'hex',
      },
    ],
    gates: [],
    elevators: [
      {
        id: 'elRight',
        x: 9,
        z: 2,
        minH: 0,
        maxH: 2,
        linkedSwitchIds: ['swLift'],
        color: '#f59e0b',
        symbol: 'circle',
      },
      {
        id: 'elSky2',
        x: 18,
        z: 2,
        minH: 2,
        maxH: 4,
        linkedSwitchIds: ['swSkyLift2'],
        color: '#8b5cf6',
        symbol: 'triangle',
      },
    ],
    crates: [],
    portals: [
      { playerId: 1, x: 23, z: 1, h: 4 },
      { playerId: 2, x: 23, z: 3, h: 4 },
    ],
  },

  // LEVEL 4: Estafet Kotak (Bridge Crate Relay)
  {
    id: 4,
    title: 'Estafet Kotak',
    subtitle: 'Bawa kotak menyeberangi jembatan tengah menuju jalur utara',
    theme: 'sunset',
    hint: 'Biru tahan tombol oranye agar Oranye bisa mendorong kotak ke tombol hijau di utara, lalu kembali ke selatan.',
    p1Spawn: { x: 0, z: 0, h: 0 },
    p2Spawn: { x: 0, z: 5, h: 0 },
    tiles: [
      // West North & South islands
      ...rectTiles(0, 3, 0, 1, 0),
      ...rectTiles(0, 3, 4, 5, 0),
      // East North island with gated pocket at (10, 0)
      ...excludeTiles(rectTiles(7, 10, 0, 1, 0), [{ x: 9, z: 1 }]),
      { x: 9, z: 1, h: 3, kind: 'wall' },
      // East South island
      ...rectTiles(7, 10, 4, 5, 0),
    ],
    switches: [
      {
        id: 'swMid',
        x: 1,
        z: 0,
        h: 0,
        mode: 'hold',
        color: '#f59e0b',
        symbol: 'circle',
      },
      {
        id: 'swDualBridge',
        x: 3,
        z: 1,
        h: 0,
        mode: 'hold',
        color: '#10b981',
        symbol: 'hex',
      },
      {
        id: 'swNorthGate',
        x: 8,
        z: 4,
        h: 0,
        mode: 'hold',
        color: '#8b5cf6',
        symbol: 'triangle',
      },
    ],
    bridges: [
      {
        id: 'midBridge',
        tiles: [
          { x: 2, z: 2, h: 0 },
          { x: 2, z: 3, h: 0 },
          { x: 3, z: 2, h: 0 },
          { x: 3, z: 3, h: 0 },
        ],
        linkedSwitchIds: ['swMid'],
        color: '#f59e0b',
        symbol: 'circle',
      },
      {
        id: 'eastBridges',
        tiles: [
          { x: 4, z: 0, h: 0 },
          { x: 5, z: 0, h: 0 },
          { x: 6, z: 0, h: 0 },
          { x: 4, z: 5, h: 0 },
          { x: 5, z: 5, h: 0 },
          { x: 6, z: 5, h: 0 },
        ],
        linkedSwitchIds: ['swDualBridge'],
        color: '#10b981',
        symbol: 'hex',
      },
    ],
    gates: [
      {
        id: 'gateNorth',
        x: 9,
        z: 0,
        h: 0,
        linkedSwitchIds: ['swNorthGate'],
        color: '#8b5cf6',
        symbol: 'triangle',
      },
    ],
    elevators: [],
    crates: [{ id: 'cRelay', x: 2, z: 4, h: 0 }],
    portals: [
      { playerId: 1, x: 10, z: 0, h: 0 },
      { playerId: 2, x: 10, z: 5, h: 0 },
    ],
  },

  // LEVEL 5: Menara Kembar (Final Challenge)
  {
    id: 5,
    title: 'Menara Kembar',
    subtitle: 'Jembatan, lift menara, kotak atas, dan gerbang salju',
    theme: 'snow',
    hint: 'Gunakan kotak bawah untuk jembatan, angkat Oranye dengan lift, dorong kotak atas ke tombol biru, lalu buka gerbang portal Biru.',
    p1Spawn: { x: 1, z: 1, h: 0 },
    p2Spawn: { x: 1, z: 3, h: 0 },
    tiles: [
      // West courtyard
      ...rectTiles(0, 4, 0, 4, 0),
      // East base (exclude elevator shaft at (9,4) and stair pit at (9,1))
      ...excludeTiles(rectTiles(8, 10, 0, 4, 0), [
        { x: 9, z: 4 },
        { x: 9, z: 1 },
      ]),
      // East upper spire (h=2): x=6..10, z=2..3 plus (8,4), (10,4), and bridge-deck (4,2), (5,2)
      ...rectTiles(6, 10, 2, 3, 2),
      { x: 8, z: 4, h: 2 },
      { x: 10, z: 4, h: 2 },
      { x: 4, z: 2, h: 2 },
      { x: 5, z: 2, h: 2 },
    ],
    switches: [
      {
        id: 'swWestBr',
        x: 3,
        z: 0,
        h: 0,
        mode: 'hold',
        color: '#f59e0b',
        symbol: 'circle',
      },
      {
        id: 'swTowerLift',
        x: 8,
        z: 0,
        h: 0,
        mode: 'hold',
        color: '#8b5cf6',
        symbol: 'triangle',
      },
      {
        id: 'swStairUp',
        x: 6,
        z: 3,
        h: 2,
        mode: 'hold',
        color: '#06b6d4',
        symbol: 'diamond',
      },
      {
        id: 'swFinalGate',
        x: 7,
        z: 2,
        h: 2,
        mode: 'hold',
        color: '#ec4899',
        symbol: 'hex',
      },
    ],
    bridges: [
      {
        id: 'brMain',
        tiles: [
          { x: 5, z: 2, h: 0 },
          { x: 6, z: 2, h: 0 },
          { x: 7, z: 2, h: 0 },
        ],
        linkedSwitchIds: ['swWestBr'],
        color: '#f59e0b',
        symbol: 'circle',
      },
      {
        id: 'brStair',
        tiles: [{ x: 9, z: 1, h: 1 }],
        linkedSwitchIds: ['swStairUp'],
        color: '#06b6d4',
        symbol: 'diamond',
      },
    ],
    gates: [
      {
        id: 'gateFinal',
        x: 5,
        z: 2,
        h: 2,
        linkedSwitchIds: ['swFinalGate'],
        color: '#ec4899',
        symbol: 'hex',
      },
    ],
    elevators: [
      {
        id: 'elTower',
        x: 9,
        z: 4,
        minH: 0,
        maxH: 2,
        linkedSwitchIds: ['swTowerLift'],
        color: '#8b5cf6',
        symbol: 'triangle',
      },
    ],
    crates: [
      { id: 'cLower', x: 2, z: 2, h: 0 },
      { id: 'cUpper', x: 8, z: 3, h: 2 },
    ],
    portals: [
      { playerId: 1, x: 4, z: 2, h: 2 },
      { playerId: 2, x: 10, z: 2, h: 2 },
    ],
  },

  // LEVEL 6: Bahu Membahu (Head-Stacking + Timed Switch — Sunset)
  {
    id: 6,
    title: 'Bahu Membahu',
    subtitle: 'Lompat ke kepala teman & kejar tombol berwaktu',
    hint: 'Satu pemain berdiri dekat tebing, rekanmu lompat ke atas kepalanya lalu naik ke atas! Injak kristal biru untuk tangga, lalu injak tombol timer oranye dan lari menyeberang.',
    theme: 'sunset',
    p1Spawn: { x: 1, z: 1, h: 0 },
    p2Spawn: { x: 2, z: 2, h: 0 },
    tiles: [
      ...rectTiles(0, 3, 0, 4, 0),
      ...rectTiles(4, 6, 0, 4, 2),
      ...rectTiles(9, 11, 0, 4, 2),
    ],
    switches: [
      {
        id: 'swStair6',
        x: 5,
        z: 1,
        h: 2,
        mode: 'latch',
        color: '#06b6d4',
        symbol: 'diamond',
      },
      {
        id: 'swSprint6',
        x: 5,
        z: 3,
        h: 2,
        mode: 'timed',
        duration: 7.0,
        color: '#f59e0b',
        symbol: 'circle',
      },
    ],
    bridges: [
      {
        id: 'brStair6',
        tiles: [{ x: 3, z: 1, h: 1 }],
        linkedSwitchIds: ['swStair6'],
        color: '#06b6d4',
        symbol: 'diamond',
      },
      {
        id: 'brEast6',
        tiles: [
          { x: 7, z: 2, h: 2 },
          { x: 8, z: 2, h: 2 },
        ],
        linkedSwitchIds: ['swSprint6'],
        color: '#f59e0b',
        symbol: 'circle',
      },
    ],
    gates: [],
    elevators: [],
    crates: [],
    portals: [
      { playerId: 1, x: 10, z: 1, h: 2 },
      { playerId: 2, x: 10, z: 3, h: 2 },
    ],
  },

  // LEVEL 7: Jembatan Kaca (Fragile Tiles + Timed Switch — Night)
  {
    id: 7,
    title: 'Jembatan Kaca',
    subtitle: 'Lantai rapuh di bawah langit malam berbintang',
    hint: 'Jangan berhenti di lantai retak! Terus berlari melintasi jembatan rapuh (pulau tengah aman), kunci kristal biru, lalu injak tombol timer oranye untuk menyeberang ke portal.',
    theme: 'night',
    p1Spawn: { x: 1, z: 1, h: 0 },
    p2Spawn: { x: 1, z: 3, h: 0 },
    tiles: [
      ...rectTiles(0, 2, 0, 4, 0),
      ...rectTiles(3, 7, 1, 1, 0, 'fragile'),
      ...rectTiles(3, 7, 3, 3, 0, 'fragile'),
      { x: 5, z: 2, h: 0 },
      ...rectTiles(8, 9, 0, 4, 0),
      ...rectTiles(11, 12, 0, 4, 0),
    ],
    switches: [
      {
        id: 'swNorth7',
        x: 8,
        z: 0,
        h: 0,
        mode: 'latch',
        color: '#06b6d4',
        symbol: 'diamond',
      },
      {
        id: 'swSouth7',
        x: 8,
        z: 4,
        h: 0,
        mode: 'timed',
        duration: 7.0,
        color: '#f59e0b',
        symbol: 'triangle',
      },
    ],
    bridges: [
      {
        id: 'brTop7',
        tiles: [{ x: 10, z: 1, h: 0 }],
        linkedSwitchIds: ['swNorth7'],
        color: '#06b6d4',
        symbol: 'diamond',
      },
      {
        id: 'brBot7',
        tiles: [
          { x: 10, z: 2, h: 0 },
          { x: 10, z: 3, h: 0 },
        ],
        linkedSwitchIds: ['swSouth7'],
        color: '#f59e0b',
        symbol: 'triangle',
      },
    ],
    gates: [],
    elevators: [],
    crates: [],
    portals: [
      { playerId: 1, x: 12, z: 1, h: 0 },
      { playerId: 2, x: 12, z: 3, h: 0 },
    ],
  },

  // LEVEL 8: Gerbang Dimensi (Paired Teleporters + Crate + Timed Gate — Sunset)
  {
    id: 8,
    title: 'Gerbang Dimensi',
    subtitle: 'Portal pindah tempat berpasangan & estafet gerbang',
    hint: 'Masuk portal warp biru muda ke balkon atas untuk mengunci jembatan bawah. Dorong kotak menyeberang ke tombol pink, lalu tekan tombol timer oranye di balkon untuk membuka gerbang bawah.',
    theme: 'sunset',
    p1Spawn: { x: 1, z: 1, h: 0 },
    p2Spawn: { x: 1, z: 3, h: 0 },
    tiles: [
      ...rectTiles(0, 3, 0, 4, 0),
      // High North-East balcony (h=2)
      ...excludeTiles(rectTiles(7, 11, 0, 1, 2), [{ x: 10, z: 0 }]),
      { x: 10, z: 0, h: 4, kind: 'wall' },
      // Low South-East island (h=0)
      ...excludeTiles(rectTiles(7, 11, 3, 4, 0), [{ x: 10, z: 4 }]),
      { x: 10, z: 4, h: 2, kind: 'wall' },
    ],
    teleporters: [
      { id: 'tpA1', pairId: 'A', x: 2, z: 0, h: 0, color: '#06b6d4' },
      { id: 'tpA2', pairId: 'A', x: 8, z: 0, h: 2, color: '#06b6d4' },
      { id: 'tpB1', pairId: 'B', x: 1, z: 4, h: 0, color: '#a855f7' },
      { id: 'tpB2', pairId: 'B', x: 7, z: 4, h: 0, color: '#a855f7' },
    ],
    switches: [
      {
        id: 'swMidBr8',
        x: 9,
        z: 0,
        h: 2,
        mode: 'latch',
        color: '#06b6d4',
        symbol: 'diamond',
      },
      {
        id: 'swBalGate8',
        x: 9,
        z: 4,
        h: 0,
        mode: 'hold',
        color: '#ec4899',
        symbol: 'hex',
      },
      {
        id: 'swLowGate8',
        x: 7,
        z: 1,
        h: 2,
        mode: 'timed',
        duration: 7.5,
        color: '#f59e0b',
        symbol: 'circle',
      },
    ],
    bridges: [
      {
        id: 'brMid8',
        tiles: [
          { x: 4, z: 3, h: 0 },
          { x: 5, z: 3, h: 0 },
          { x: 6, z: 3, h: 0 },
        ],
        linkedSwitchIds: ['swMidBr8'],
        color: '#06b6d4',
        symbol: 'diamond',
      },
    ],
    gates: [
      {
        id: 'gateBal8',
        x: 10,
        z: 1,
        h: 2,
        linkedSwitchIds: ['swBalGate8'],
        color: '#ec4899',
        symbol: 'hex',
      },
      {
        id: 'gateLow8',
        x: 10,
        z: 3,
        h: 0,
        linkedSwitchIds: ['swLowGate8'],
        color: '#f59e0b',
        symbol: 'circle',
      },
    ],
    elevators: [],
    crates: [{ id: 'cDim8', x: 2, z: 2, h: 0 }],
    portals: [
      { playerId: 1, x: 11, z: 1, h: 2 },
      { playerId: 2, x: 11, z: 3, h: 0 },
    ],
  },

  // LEVEL 9: Puncak Beku (Fragile Ice + Timed Lift + Shortcut — Snow)
  {
    id: 9,
    title: 'Puncak Beku',
    subtitle: 'Jembatan es retak & lift timer di puncak salju',
    hint: 'Lari melintasi es retak ke pulau tengah, tekan tombol timer ungu lalu cepat naik ke lift! Kunci kristal biru di puncak untuk jembatan pintas, lalu seberangi es retak terakhir.',
    theme: 'snow',
    p1Spawn: { x: 1, z: 1, h: 0 },
    p2Spawn: { x: 1, z: 3, h: 0 },
    tiles: [
      ...rectTiles(0, 3, 0, 4, 0),
      ...rectTiles(4, 6, 1, 1, 0, 'fragile'),
      ...rectTiles(4, 6, 3, 3, 0, 'fragile'),
      ...rectTiles(7, 8, 0, 2, 0),
      ...rectTiles(8, 10, 3, 4, 2),
      ...rectTiles(11, 12, 3, 4, 2, 'fragile'),
      ...rectTiles(13, 14, 2, 4, 2),
    ],
    switches: [
      {
        id: 'swLift9',
        x: 8,
        z: 0,
        h: 0,
        mode: 'timed',
        duration: 7.5,
        color: '#8b5cf6',
        symbol: 'triangle',
      },
      {
        id: 'swShortcut9',
        x: 9,
        z: 3,
        h: 2,
        mode: 'latch',
        color: '#06b6d4',
        symbol: 'diamond',
      },
    ],
    bridges: [
      {
        id: 'brShortcut9',
        tiles: [
          { x: 4, z: 2, h: 0 },
          { x: 5, z: 2, h: 0 },
          { x: 6, z: 2, h: 0 },
        ],
        linkedSwitchIds: ['swShortcut9'],
        color: '#06b6d4',
        symbol: 'diamond',
      },
    ],
    gates: [],
    elevators: [
      {
        id: 'elIce9',
        x: 7,
        z: 3,
        minH: 0,
        maxH: 2,
        linkedSwitchIds: ['swLift9'],
        color: '#8b5cf6',
        symbol: 'triangle',
      },
    ],
    crates: [],
    portals: [
      { playerId: 1, x: 14, z: 2, h: 2 },
      { playerId: 2, x: 14, z: 4, h: 2 },
    ],
  },

  // LEVEL 10: Menara Bintang (Grand Finale — All New Mechanics — Night)
  {
    id: 10,
    title: 'Menara Bintang',
    subtitle: 'Ujian akhir: naik kepala, lantai rapuh, warp & timer',
    hint: 'Naik ke kepala teman untuk mencapai tebing tengah dan buka tangga. Satu pemain lari lewat jembatan rapuh utara untuk kunci jembatan penghubung, yang lain warp ke selatan untuk buka gerbang timer!',
    theme: 'night',
    p1Spawn: { x: 1, z: 1, h: 0 },
    p2Spawn: { x: 2, z: 2, h: 0 },
    tiles: [
      ...rectTiles(0, 3, 0, 4, 0),
      ...rectTiles(4, 5, 0, 4, 2),
      ...rectTiles(6, 9, 1, 1, 2, 'fragile'),
      ...rectTiles(10, 11, 0, 1, 2),
      ...rectTiles(10, 11, 3, 4, 2),
      // Final star sanctuary behind gate at (12, 2, h=2)
      { x: 12, z: 1, h: 4, kind: 'wall' },
      { x: 12, z: 2, h: 2 },
      { x: 12, z: 3, h: 4, kind: 'wall' },
      ...rectTiles(13, 14, 1, 3, 2),
    ],
    teleporters: [
      { id: 'tpStar1', pairId: 'S', x: 5, z: 4, h: 2, color: '#a855f7' },
      { id: 'tpStar2', pairId: 'S', x: 10, z: 4, h: 2, color: '#a855f7' },
    ],
    switches: [
      {
        id: 'swStar1',
        x: 4,
        z: 0,
        h: 2,
        mode: 'latch',
        color: '#06b6d4',
        symbol: 'diamond',
      },
      {
        id: 'swStarBr',
        x: 11,
        z: 0,
        h: 2,
        mode: 'latch',
        color: '#38bdf8',
        symbol: 'triangle',
      },
      {
        id: 'swStarGate',
        x: 11,
        z: 3,
        h: 2,
        mode: 'timed',
        duration: 8.0,
        color: '#f59e0b',
        symbol: 'hex',
      },
    ],
    bridges: [
      {
        id: 'brStarStair',
        tiles: [{ x: 3, z: 0, h: 1 }],
        linkedSwitchIds: ['swStar1'],
        color: '#06b6d4',
        symbol: 'diamond',
      },
      {
        id: 'brStarLink',
        tiles: [
          { x: 10, z: 2, h: 2 },
          { x: 11, z: 2, h: 2 },
        ],
        linkedSwitchIds: ['swStarBr'],
        color: '#38bdf8',
        symbol: 'triangle',
      },
    ],
    gates: [
      {
        id: 'gateStarFinal',
        x: 12,
        z: 2,
        h: 2,
        linkedSwitchIds: ['swStarGate'],
        color: '#f59e0b',
        symbol: 'hex',
      },
    ],
    elevators: [],
    crates: [],
    portals: [
      { playerId: 1, x: 14, z: 1, h: 2 },
      { playerId: 2, x: 14, z: 3, h: 2 },
    ],
  },
];
