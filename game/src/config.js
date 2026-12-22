export const WORLD = { w: 1900, h: 1400 };

export const CUP_POINTS = [15, 12, 10, 8, 6, 4, 2, 1];

export const TRACKS = [
  {
    id: 'comet_cove',
    name: 'Comet Cove Circuit',
    tagline: 'Sunny teal coastlines and swaying palm trees.',
    laps: 3,
    width: 170,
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
  }
];

export const ITEMS = [
  {
    id: 'boost',
    name: 'Turbo Pepper',
    icon: '🌶️',
    color: '#FF4500',
    desc: 'Grants an explosive burst of top speed. More potent and longer lasting when trailing behind in the pack!'
  },
  {
    id: 'comet',
    name: 'Comet Orb',
    icon: '☄️',
    color: '#9400D3',
    desc: 'Fires a homing orb that relentlessly tracks and spins out the leading racer.'
  },
  {
    id: 'slick',
    name: 'Oil Slick',
    icon: '🛢️',
    color: '#333333',
    desc: 'Drops a slippery hazard behind your kart to spin out any pursuers.'
  },
  {
    id: 'shield',
    name: 'Bubble Shield',
    icon: '🛡️',
    color: '#00CED1',
    desc: 'Envelops your kart in a protective barrier against hazards, spins, and attacks.'
  },
  {
    id: 'star',
    name: 'Comet Star',
    icon: '⭐',
    color: '#FFD700',
    desc: 'Invincibility and blazing speed. Grants extra duration and catch-up power when further back.'
  },
  {
    id: 'storm',
    name: 'Storm Bell',
    icon: '🔔',
    color: '#4682B4',
    desc: 'Summons thunderclouds over every opponent ahead, striking and slowing them down.'
  }
];
