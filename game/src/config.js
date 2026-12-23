export const WORLD = { w: 1900, h: 1400 };

export const CUP_POINTS = [15, 12, 10, 8, 6, 5, 4, 3, 2, 1, 0, 0];

export const SLIPSTREAM = {
  draftRange: 140,
  chargeTime: 1.8,
  boostStrength: 1.45,
  boostDuration: 2.2
};

export const TRACKS = [
  {
    id: 'comet_cove',
    name: 'Comet Cove Circuit',
    tagline: 'Sunny teal coastlines and swaying palm trees.',
    laps: 3,
    width: 170,
    weather: 'clear',
    cup: 'Comet Cup',
    theme: {
      sky: '#87CEEB',
      ground: '#4CAF50',
      groundAlt: '#388E3C',
      road: '#555555',
      roadAlt: '#444444',
      edgeA: '#FFFFFF',
      edgeB: '#FF5722',
      accent: '#00BCD4',
      decor: 'palm'
    },
    points: [
      [950, 1250], [1300, 1200], [1600, 1000], [1750, 700],
      [1650, 400], [1350, 200], [950, 150], [550, 200],
      [250, 400], [150, 700], [300, 1000], [600, 1200]
    ],
    shortcut: { from: [300, 1000], to: [1300, 1200], width: 90 },
    itemRows: [0.25, 0.55, 0.85],
    boostPads: [0.15, 0.65]
  },
  {
    id: 'ember_peak',
    name: 'Ember Peak Switchbacks',
    tagline: 'Dark volcanic rock with bubbling lava flows.',
    laps: 3,
    width: 160,
    weather: 'volcanic-ash',
    cup: 'Comet Cup',
    theme: {
      sky: '#2C1D28',
      ground: '#3E2723',
      groundAlt: '#271C19',
      road: '#333333',
      roadAlt: '#222222',
      edgeA: '#FFB300',
      edgeB: '#FF3D00',
      accent: '#FF5722',
      decor: 'rock'
    },
    points: [
      [950, 1250], [1500, 1150], [1300, 900], [1650, 750],
      [1400, 500], [1700, 300], [1100, 180], [700, 200],
      [400, 400], [600, 650], [300, 850], [500, 1100]
    ],
    shortcut: { from: [500, 1100], to: [1300, 900], width: 90 },
    itemRows: [0.2, 0.5, 0.8],
    boostPads: [0.3, 0.7]
  },
  {
    id: 'moonlit_harbor',
    name: 'Moonlit Harbor Grand Prix',
    tagline: 'Bustling night port glowing with neon lights.',
    laps: 3,
    width: 180,
    weather: 'neon-night',
    cup: 'Comet Cup',
    theme: {
      sky: '#0B132B',
      ground: '#1C2541',
      groundAlt: '#0B132B',
      road: '#222738',
      roadAlt: '#1A1E29',
      edgeA: '#00FFFF',
      edgeB: '#FF00FF',
      accent: '#3A86FF',
      decor: 'lamp'
    },
    points: [
      [950, 1250], [1400, 1100], [1650, 850], [1550, 550],
      [1700, 300], [1200, 200], [950, 350], [700, 200],
      [300, 350], [200, 700], [450, 950], [650, 1150]
    ],
    shortcut: { from: [450, 950], to: [1400, 1100], width: 90 },
    itemRows: [0.3, 0.6, 0.9],
    boostPads: [0.4, 0.8]
  },
  {
    id: 'aurora_ridge',
    name: 'Aurora Ridge Frostway',
    tagline: 'Gleaming snowfields under dancing northern lights.',
    laps: 3,
    width: 175,
    weather: 'aurora',
    cup: 'Comet Cup',
    theme: {
      sky: '#0A1128',
      ground: '#E0F7FA',
      groundAlt: '#B2EBF2',
      road: '#4A5568',
      roadAlt: '#2D3748',
      edgeA: '#00FFFF',
      edgeB: '#FFFFFF',
      accent: '#7F9CF5',
      decor: 'pine'
    },
    points: [
      [950, 200], [1300, 250], [1600, 500], [1700, 800],
      [1500, 1100], [1100, 1250], [800, 1200], [500, 1100],
      [300, 900], [200, 600], [400, 350], [700, 220]
    ],
    shortcut: { from: [300, 900], to: [1100, 1250], width: 90 },
    itemRows: [0.2, 0.5, 0.8],
    boostPads: [0.25, 0.75]
  },
  {
    id: 'sunbaked_dunes',
    name: 'Sunbaked Dunes Canyon',
    tagline: 'Arid sandstone canyons and blazing desert sun.',
    laps: 3,
    width: 165,
    weather: 'sandstorm',
    cup: 'Ember Cup',
    theme: {
      sky: '#FFD166',
      ground: '#D97706',
      groundAlt: '#B45309',
      road: '#78350F',
      roadAlt: '#451A03',
      edgeA: '#F59E0B',
      edgeB: '#EF4444',
      accent: '#F97316',
      decor: 'rock'
    },
    points: [
      [950, 1150], [1250, 1100], [1500, 900], [1650, 650],
      [1550, 400], [1300, 250], [950, 200], [600, 250],
      [350, 400], [250, 700], [450, 1000], [700, 1100]
    ],
    shortcut: { from: [450, 1000], to: [1250, 1100], width: 90 },
    itemRows: [0.25, 0.55, 0.85],
    boostPads: [0.35, 0.7]
  },
  {
    id: 'neon_skyline',
    name: 'Neon Skyline Boulevard',
    tagline: 'Cyberpunk cityscape gleaming in the midnight rain.',
    laps: 3,
    width: 180,
    weather: 'rain',
    cup: 'Ember Cup',
    theme: {
      sky: '#0F172A',
      ground: '#1E293B',
      groundAlt: '#0F172A',
      road: '#1E293B',
      roadAlt: '#0F172A',
      edgeA: '#EC4899',
      edgeB: '#8B5CF6',
      accent: '#38BDF8',
      decor: 'lamp'
    },
    points: [
      [950, 1200], [1350, 1150], [1600, 950], [1700, 700],
      [1600, 450], [1350, 250], [950, 200], [550, 250],
      [300, 450], [200, 750], [400, 1000], [700, 1150]
    ],
    shortcut: { from: [300, 450], to: [1350, 250], width: 90 },
    itemRows: [0.3, 0.6, 0.9],
    boostPads: [0.2, 0.8]
  },
  {
    id: 'coral_bay_boardwalk',
    name: 'Coral Bay Boardwalk',
    tagline: 'Sunny boardwalks along golden coastal waters at sunset.',
    laps: 3,
    width: 170,
    weather: 'sunset',
    cup: 'Ember Cup',
    theme: {
      sky: '#FF7E5F',
      ground: '#2E8B57',
      groundAlt: '#228B22',
      road: '#4A4A4A',
      roadAlt: '#3A3A3A',
      edgeA: '#FFD700',
      edgeB: '#FF69B4',
      accent: '#FFA500',
      decor: 'palm'
    },
    points: [
      [950, 1200], [1300, 1150], [1600, 900], [1750, 600],
      [1600, 300], [1250, 150], [950, 200], [650, 150],
      [350, 350], [200, 650], [350, 950], [650, 1150]
    ],
    shortcut: { from: [350, 950], to: [1300, 1150], width: 90 },
    itemRows: [0.25, 0.55, 0.85],
    boostPads: [0.2, 0.7]
  },
  {
    id: 'verdant_volcano_rim',
    name: 'Verdant Volcano Rim',
    tagline: 'Lush prehistoric jungles encircling an active crater.',
    laps: 3,
    width: 165,
    weather: 'volcanic-ash',
    cup: 'Ember Cup',
    theme: {
      sky: '#3B1F2B',
      ground: '#1B4D3E',
      groundAlt: '#11382C',
      road: '#2B2B2B',
      roadAlt: '#1B1B1B',
      edgeA: '#FF4500',
      edgeB: '#FFD700',
      accent: '#32CD32',
      decor: 'rock'
    },
    points: [
      [950, 1150], [1350, 1100], [1600, 850], [1500, 550],
      [1700, 350], [1200, 250], [950, 450], [700, 250],
      [250, 350], [350, 700], [500, 950], [750, 1100]
    ],
    shortcut: { from: [500, 950], to: [1350, 1100], width: 90 },
    itemRows: [0.2, 0.5, 0.8],
    boostPads: [0.3, 0.75]
  },
  {
    id: 'crystal_cavern_gp',
    name: 'Crystal Cavern Grand Prix',
    tagline: 'Gleaming underground crystal caves and glowing mineral veins.',
    laps: 3,
    width: 170,
    weather: 'crystal-glow',
    cup: 'Aurora Cup',
    theme: {
      sky: '#1E1B4B',
      ground: '#312E81',
      groundAlt: '#1E1B4B',
      road: '#374151',
      roadAlt: '#1F2937',
      edgeA: '#A855F7',
      edgeB: '#38BDF8',
      accent: '#C084FC',
      decor: 'rock'
    },
    points: [
      [950, 1200], [1300, 1100], [1600, 850], [1700, 600],
      [1550, 350], [1250, 200], [950, 250], [650, 200],
      [350, 400], [200, 700], [450, 950], [700, 1150]
    ],
    shortcut: { from: [350, 400], to: [1250, 200], width: 90 },
    itemRows: [0.25, 0.55, 0.85],
    boostPads: [0.2, 0.7]
  },
  {
    id: 'sakura_speedway',
    name: 'Sakura Speedway',
    tagline: 'Serene cherry blossom gardens under falling pink petals.',
    laps: 3,
    width: 170,
    weather: 'petal-fall',
    cup: 'Aurora Cup',
    theme: {
      sky: '#FCE7F3',
      ground: '#059669',
      groundAlt: '#047857',
      road: '#4B5563',
      roadAlt: '#374151',
      edgeA: '#F472B6',
      edgeB: '#FBCFE8',
      accent: '#EC4899',
      decor: 'pine'
    },
    points: [
      [950, 1250], [1350, 1150], [1650, 900], [1700, 600],
      [1500, 350], [1150, 200], [950, 300], [750, 200],
      [400, 350], [250, 700], [450, 1000], [700, 1200]
    ],
    shortcut: { from: [400, 350], to: [1150, 200], width: 90 },
    itemRows: [0.3, 0.6, 0.9],
    boostPads: [0.25, 0.75]
  },
  {
    id: 'glacier_bay_iceway',
    name: 'Glacier Bay Iceway',
    tagline: 'Frozen coastal bay with towering icebergs and slippery slopes.',
    laps: 3,
    width: 175,
    weather: 'snow',
    cup: 'Aurora Cup',
    theme: {
      sky: '#E0F2FE',
      ground: '#BAE6FD',
      groundAlt: '#7DD3FC',
      road: '#475569',
      roadAlt: '#334155',
      edgeA: '#38BDF8',
      edgeB: '#FFFFFF',
      accent: '#0EA5E9',
      decor: 'pine'
    },
    points: [
      [950, 200], [1300, 300], [1600, 550], [1650, 850],
      [1450, 1150], [1100, 1250], [950, 1100], [800, 1250],
      [450, 1100], [300, 750], [500, 450], [750, 250]
    ],
    shortcut: { from: [300, 750], to: [1100, 1250], width: 90 },
    itemRows: [0.2, 0.5, 0.8],
    boostPads: [0.3, 0.7]
  },
  {
    id: 'solar_eclipse_speedway',
    name: 'Solar Eclipse Speedway',
    tagline: 'Mystical desert dunes shrouded in total solar eclipse shadow.',
    laps: 3,
    width: 165,
    weather: 'eclipse',
    cup: 'Aurora Cup',
    theme: {
      sky: '#311042',
      ground: '#9A3412',
      groundAlt: '#7C2D12',
      road: '#292524',
      roadAlt: '#1C1917',
      edgeA: '#F59E0B',
      edgeB: '#A855F7',
      accent: '#F97316',
      decor: 'rock'
    },
    points: [
      [950, 1200], [1400, 1100], [1650, 850], [1600, 550],
      [1700, 300], [1150, 180], [950, 320], [750, 180],
      [300, 350], [200, 700], [450, 1000], [700, 1150]
    ],
    shortcut: { from: [300, 350], to: [1150, 180], width: 90 },
    itemRows: [0.25, 0.55, 0.85],
    boostPads: [0.2, 0.8]
  }
];

export const RACERS = [
  {
    name: 'You — Comet Kid',
    color: '#FF2222',
    accent: '#FFAA00',
    skill: 0.90,
    topSpeed: 320,
    accel: 1.2,
    handling: 1.1
  },
  {
    name: 'Aero Ace',
    color: '#0088FF',
    accent: '#00FFFF',
    skill: 0.95,
    topSpeed: 335,
    accel: 1.1,
    handling: 1.0
  },
  {
    name: 'Verde Viper',
    color: '#00CC44',
    accent: '#ADFF2F',
    skill: 0.88,
    topSpeed: 310,
    accel: 1.3,
    handling: 1.2
  },
  {
    name: 'Solar Spark',
    color: '#FFCC00',
    accent: '#FFFFFF',
    skill: 0.92,
    topSpeed: 325,
    accel: 1.15,
    handling: 1.05
  },
  {
    name: 'Nebula Nomad',
    color: '#9933FF',
    accent: '#FF00FF',
    skill: 0.96,
    topSpeed: 340,
    accel: 1.05,
    handling: 0.95
  },
  {
    name: 'Magma Maven',
    color: '#FF6600',
    accent: '#FFFF00',
    skill: 0.91,
    topSpeed: 330,
    accel: 1.25,
    handling: 1.0
  },
  {
    name: 'Pink Pulsar',
    color: '#FF3399',
    accent: '#FFB6C1',
    skill: 0.89,
    topSpeed: 315,
    accel: 1.2,
    handling: 1.15
  },
  {
    name: 'Frost Phantom',
    color: '#00E5EE',
    accent: '#FFFFFF',
    skill: 0.94,
    topSpeed: 335,
    accel: 1.1,
    handling: 1.08
  },
  {
    name: 'Cyber Crusader',
    color: '#00F0FF',
    accent: '#FF007F',
    skill: 0.93,
    topSpeed: 330,
    accel: 1.18,
    handling: 1.05
  },
  {
    name: 'Quantum Quake',
    color: '#10B981',
    accent: '#6EE7B7',
    skill: 0.87,
    topSpeed: 305,
    accel: 1.35,
    handling: 1.25
  },
  {
    name: 'Solaris Stride',
    color: '#F59E0B',
    accent: '#FEF08A',
    skill: 0.95,
    topSpeed: 338,
    accel: 1.12,
    handling: 0.98
  },
  {
    name: 'Void Vanguard',
    color: '#6366F1',
    accent: '#C7D2FE',
    skill: 0.97,
    topSpeed: 345,
    accel: 1.02,
    handling: 0.92
  }
];

export const ITEMS = [
  {
    id: 'boost',
    name: 'Turbo Pepper',
    icon: '🌶️',
    color: '#FF4500',
    desc: 'Grants an explosive burst of top speed. More potent and longer lasting when trailing behind in the pack!',
    rarity: 'common',
    weight: 0.4
  },
  {
    id: 'comet',
    name: 'Comet Orb',
    icon: '☄️',
    color: '#9400D3',
    desc: 'Fires a homing orb that relentlessly tracks and spins out the leading racer.',
    rarity: 'common',
    weight: 0.45
  },
  {
    id: 'slick',
    name: 'Oil Slick',
    icon: '🛢️',
    color: '#333333',
    desc: 'Drops a slippery hazard behind your kart to spin out any pursuers.',
    rarity: 'common',
    weight: 0.4
  },
  {
    id: 'shield',
    name: 'Bubble Shield',
    icon: '🛡️',
    color: '#00CED1',
    desc: 'Envelops your kart in a protective barrier against hazards, spins, and attacks.',
    rarity: 'common',
    weight: 0.4
  },
  {
    id: 'star',
    name: 'Comet Star',
    icon: '⭐',
    color: '#FFD700',
    desc: 'Invincibility and blazing speed. Grants extra duration and catch-up power when further back.',
    rarity: 'rare',
    weight: 0.7
  },
  {
    id: 'storm',
    name: 'Storm Bell',
    icon: '🔔',
    color: '#4682B4',
    desc: 'Summons thunderclouds over every opponent ahead, striking and slowing them down.',
    rarity: 'rare',
    weight: 0.75
  },
  {
    id: 'triple_boost',
    name: 'Triple Turbo',
    icon: '🚀',
    color: '#FF6B6B',
    desc: 'Stores three successive turbo boosts for explosive acceleration surges when catching up.',
    rarity: 'rare',
    weight: 0.65
  },
  {
    id: 'magnet',
    name: 'Draft Magnet',
    icon: '🧲',
    color: '#4D96FF',
    desc: 'Magnetic tether that pulls your kart toward the nearest racer ahead in the pack.',
    rarity: 'common',
    weight: 0.5
  },
  {
    id: 'frost_patch',
    name: 'Frost Trap',
    icon: '❄️',
    color: '#6FCF97',
    desc: 'Deploys an icy hazard that freezes and slips trailing or leading karts.',
    rarity: 'common',
    weight: 0.45
  },
  {
    id: 'rocket_ride',
    name: 'Bullet Rocket',
    icon: '⚡',
    color: '#F2994A',
    desc: 'Transforms your kart into an uncontrollable high-speed rocket surging past rivals.',
    rarity: 'rare',
    weight: 0.8
  },
  {
    id: 'coin_magnet',
    name: 'Ring Magnet',
    icon: '🪙',
    color: '#F2C94C',
    desc: 'Attracts nearby coins and turbo energy fields automatically from a distance.',
    rarity: 'common',
    weight: 0.4
  },
  {
    id: 'mirror_shield',
    name: 'Mirror Barrier',
    icon: '🔮',
    color: '#BB6BD9',
    desc: 'Reflects incoming homing orbs and hazards back at attackers with interest.',
    rarity: 'rare',
    weight: 0.6
  },
  {
    id: 'meteor_shower',
    name: 'Meteor Shower',
    icon: '🌠',
    color: '#FF4500',
    desc: 'Hails fiery meteors down on racers ahead.',
    rarity: 'epic',
    weight: 0.9
  },
  {
    id: 'warp_gate',
    name: 'Warp Gate',
    icon: '🌀',
    color: '#9333EA',
    desc: 'Teleports your kart forward along the track.',
    rarity: 'legendary',
    weight: 0.95
  },
  {
    id: 'magnet_storm',
    name: 'Magnet Storm',
    icon: '🧲',
    color: '#3B82F6',
    desc: 'Pulls nearby racers off line with a magnetic pulse.',
    rarity: 'epic',
    weight: 0.85
  },
  {
    id: 'phoenix_wings',
    name: 'Phoenix Wings',
    icon: '🦅',
    color: '#F59E0B',
    desc: 'Grants brief flight over off-track slowdowns.',
    rarity: 'epic',
    weight: 0.88
  },
  {
    id: 'comet_trail_charge',
    name: 'Comet Trail Charge',
    icon: '💫',
    color: '#8B5CF6',
    desc: 'Instant slipstream charge for a sudden burst of speed.',
    rarity: 'common',
    weight: 0.45
  },
  {
    id: 'gravity_well',
    name: 'Gravity Well',
    icon: '🕳️',
    color: '#3B82F6',
    desc: 'Deploys a gravitational vortex that slows karts ahead in a zone.',
    rarity: 'rare',
    weight: 0.7
  },
  {
    id: 'starlight_sprint',
    name: 'Starlight Sprint',
    icon: '🌟',
    color: '#FCD34D',
    desc: 'Enhances top speed and grip for precision cornering.',
    rarity: 'rare',
    weight: 0.65
  },
  {
    id: 'tidal_wave',
    name: 'Tidal Wave',
    icon: '🌊',
    color: '#0284C7',
    desc: 'Summons a rushing tidal wave that pushes nearby rivals sideways.',
    rarity: 'epic',
    weight: 0.85
  }
];

export const CUP_STATS = {
  tracks: 12,
  racers: 12,
  items: 20,
  laps: 3,
  shortcutsPerTrack: 1,
  cups: 3
};
