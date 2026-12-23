import { TRACKS, RACERS, CUP_POINTS } from './config.js';
import { mulberry32 } from './random.js';

function catmullRom(p0, p1, p2, p3, t) {
  const v0 = (p2 - p0) * 0.5;
  const v1 = (p3 - p1) * 0.5;
  const t2 = t * t;
  const t3 = t2 * t;
  return (2 * p1 - 2 * p2 + v0 + v1) * t3 +
         (-3 * p1 + 3 * p2 - 2 * v0 - v1) * t2 +
         v0 * t +
         p1;
}

function catmullRomDeriv(p0, p1, p2, p3, t) {
  const v0 = (p2 - p0) * 0.5;
  const v1 = (p3 - p1) * 0.5;
  const t2 = t * t;
  return 3 * (2 * p1 - 2 * p2 + v0 + v1) * t2 +
         2 * (-3 * p1 + 3 * p2 - 2 * v0 - v1) * t +
         v0;
}

export function buildTrack(track) {
  const points = track.points;
  const n = points.length;
  const samples = [];
  const subSteps = Math.max(30, Math.round(600 / n));
  let total = 0;
  let prevPoint = null;

  for (let i = 0; i < n; i++) {
    const p0 = points[(i - 1 + n) % n];
    const p1 = points[i];
    const p2 = points[(i + 1) % n];
    const p3 = points[(i + 2) % n];

    for (let step = 0; step < subSteps; step++) {
      const t = step / subSteps;
      const x = catmullRom(p0[0], p1[0], p2[0], p3[0], t);
      const y = catmullRom(p0[1], p1[1], p2[1], p3[1], t);

      const dx = catmullRomDeriv(p0[0], p1[0], p2[0], p3[0], t);
      const dy = catmullRomDeriv(p0[1], p1[1], p2[1], p3[1], t);
      const len = Math.hypot(dx, dy) || 1;
      const tx = dx / len;
      const ty = dy / len;
      const nx = -ty;
      const ny = tx;

      let s = total;
      if (prevPoint) {
        total += Math.hypot(x - prevPoint.x, y - prevPoint.y);
        s = total;
      }

      const sample = { x, y, tx, ty, nx, ny, s };
      samples.push(sample);
      prevPoint = sample;
    }
  }

  if (samples.length > 0) {
    const first = samples[0];
    const last = samples[samples.length - 1];
    total += Math.hypot(first.x - last.x, first.y - last.y);
  }

  return {
    samples,
    total,
    width: track.width,
    def: track
  };
}

export function nearestSample(track, x, y, hintIdx) {
  const samples = track.samples;
  const n = samples.length;
  const centerIdx = (typeof hintIdx === 'number' && !isNaN(hintIdx)) ? (hintIdx | 0) % n : 0;
  let bestIdx = centerIdx;
  let minDist = Infinity;
  const window = 28;

  for (let i = -window; i <= window; i++) {
    const idx = (centerIdx + i + n) % n;
    const s = samples[idx];
    const dist = Math.hypot(s.x - x, s.y - y);
    if (dist < minDist) {
      minDist = dist;
      bestIdx = idx;
    }
  }

  if (minDist > 350) {
    for (let i = 0; i < n; i += 10) {
      const s = samples[i];
      const dist = Math.hypot(s.x - x, s.y - y);
      if (dist < minDist) {
        minDist = dist;
        bestIdx = i;
      }
    }
    const center = bestIdx;
    for (let i = -10; i <= 10; i++) {
      const idx = (center + i + n) % n;
      const s = samples[idx];
      const dist = Math.hypot(s.x - x, s.y - y);
      if (dist < minDist) {
        minDist = dist;
        bestIdx = idx;
      }
    }
  }

  return {
    idx: bestIdx,
    dist: minDist,
    sample: samples[bestIdx]
  };
}

export function createRace(trackIdx, seed, cupPoints) {
  const rng = mulberry32(seed !== undefined ? seed : 42);
  const def = TRACKS[trackIdx] || TRACKS[0];
  const track = buildTrack(def);
  const s0 = track.samples[0];

  const karts = [];
  for (let i = 0; i < 12; i++) {
    const row = Math.floor(i / 2);
    const col = i % 2;
    const colOffset = (col === 0 ? 1 : -1) * 45;
    const backDist = 28 + row * 52 + (col === 1 ? 22 : 0);

    const x = s0.x - s0.tx * backDist + s0.nx * colOffset;
    const y = s0.y - s0.ty * backDist + s0.ny * colOffset;
    const angle = Math.atan2(s0.ty, s0.tx);
    const racer = RACERS[i];

    const nearest = nearestSample(track, x, y, 0);
    const sampleIdx = nearest.idx;
    let progress = nearest.sample.s;
    if (progress > track.total * 0.75) {
      progress -= track.total;
    }

    karts.push({
      i,
      racer,
      x,
      y,
      angle,
      speed: 0,
      sampleIdx,
      progress,
      lap: 1,
      place: i + 1,
      item: null,
      itemT: 0,
      boostT: 0,
      spinT: 0,
      shieldT: 0,
      starT: 0,
      slowT: 0,
      tripleBoost: 0,
      magnetT: 0,
      rocketT: 0,
      coinMagnetT: 0,
      mirrorT: 0,
      phoenixT: 0,
      trailCharge: 0,
      draftingTarget: null,
      slingshotT: 0,
      invulnerableT: 0,
      starlightT: 0,
      drift: 0,
      driftCharge: 0,
      offroad: false,
      finished: false,
      finishTime: 0,
      isPlayer: i === 0,
      aiOffset: (col === 0 ? 25 : -25) + (rng() - 0.5) * 20,
      aiSkill: racer.skill + (rng() - 0.5) * 0.1,
      aiItemDelay: 1.5 + rng() * 2.5,
      _prevSampleIdx: sampleIdx,
      _shortcutLap: 0
    });
  }

  const pickups = [];
  if (def.itemRows) {
    for (const frac of def.itemRows) {
      const sIdx = Math.floor(frac * track.samples.length) % track.samples.length;
      const sample = track.samples[sIdx];
      const offsets = [-65, -32, 0, 32, 65];
      for (const off of offsets) {
        pickups.push({
          x: sample.x + sample.nx * off,
          y: sample.y + sample.ny * off,
          sampleIdx: sIdx,
          taken: false,
          respawnT: 0
        });
      }
    }
  }

  const boostPads = [];
  if (def.boostPads) {
    for (const frac of def.boostPads) {
      const sIdx = Math.floor(frac * track.samples.length) % track.samples.length;
      const sample = track.samples[sIdx];
      boostPads.push({
        x: sample.x,
        y: sample.y,
        angle: Math.atan2(sample.ty, sample.tx),
        sampleIdx: sIdx
      });
    }
  }

  const state = {
    trackIdx,
    track,
    def,
    rng,
    time: 0,
    phase: 'countdown',
    countT: 3.2,
    message: '',
    messageT: 0,
    karts,
    pickups,
    boostPads,
    projectiles: [],
    slicks: [],
    frostPatches: [],
    gravityWells: [],
    particles: [],
    cupPoints: cupPoints || Array(12).fill(0),
    results: null,
    activeWeather: def.weather,
    weather: def.weather,
    meteorTargets: []
  };
  standings(state);
  return state;
}

export function standings(state) {
  const karts = [...state.karts];
  karts.sort((a, b) => {
    if (a.finished && b.finished) return a.finishTime - b.finishTime;
    if (a.finished) return -1;
    if (b.finished) return 1;
    return b.progress - a.progress;
  });
  for (let i = 0; i < karts.length; i++) {
    karts[i].place = i + 1;
  }
  return karts;
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const l2 = (x2 - x1) ** 2 + (y2 - y1) ** 2;
  if (l2 === 0) return Math.hypot(px - x1, py - y1);
  let t = ((px - x1) * (x2 - x1) + (py - y1) * (y2 - y1)) / l2;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (x1 + t * (x2 - x1)), py - (y1 + t * (y2 - y1)));
}

function awardItem(state, kart) {
  const place = kart.place;
  const rng = state.rng;
  let pool;
  if (place >= 9) {
    pool = ['rocket_ride', 'star', 'storm', 'triple_boost', 'comet', 'frost_patch', 'meteor_shower', 'warp_gate', 'magnet_storm', 'phoenix_wings', 'comet_trail_charge', 'gravity_well', 'starlight_sprint', 'tidal_wave'];
  } else if (place >= 5) {
    pool = ['boost', 'comet', 'slick', 'shield', 'triple_boost', 'magnet', 'coin_magnet', 'frost_patch', 'meteor_shower', 'warp_gate', 'magnet_storm', 'phoenix_wings', 'comet_trail_charge', 'gravity_well', 'starlight_sprint', 'tidal_wave'];
  } else {
    pool = ['shield', 'slick', 'mirror_shield', 'boost', 'coin_magnet', 'magnet', 'warp_gate', 'phoenix_wings', 'comet_trail_charge', 'starlight_sprint'];
  }
  const item = pool[Math.floor(rng() * pool.length)];
  kart.item = item;
  kart.itemT = 0;
  if (kart.isPlayer) {
    state.message = `${item.replace('_', ' ').toUpperCase()}!`;
    state.messageT = 1.5;
  }
}

function useItem(state, kart) {
  const item = kart.item;
  if (!item) return;
  kart.item = null;

  if (item === 'boost') {
    kart.boostT = 1.6;
    if (kart.isPlayer) {
      state.message = "TURBO BOOST!";
      state.messageT = 1.2;
    }
  } else if (item === 'comet') {
    let target = null;
    for (const k of state.karts) {
      if (k.place === kart.place - 1) {
        target = k;
        break;
      }
    }
    if (!target) {
      for (const k of state.karts) {
        if (k.place === 1 && k !== kart) {
          target = k;
          break;
        }
      }
    }
    if (target) {
      state.projectiles.push({
        x: kart.x,
        y: kart.y,
        target,
        speed: 500,
        fromKart: kart
      });
      if (kart.isPlayer) {
        state.message = "COMET ORB!";
        state.messageT = 1.5;
      }
    }
  } else if (item === 'slick') {
    state.slicks.push({
      x: kart.x - Math.cos(kart.angle) * 35,
      y: kart.y - Math.sin(kart.angle) * 35
    });
    if (kart.isPlayer) {
      state.message = "OIL SLICK!";
      state.messageT = 1.2;
    }
  } else if (item === 'shield') {
    kart.shieldT = 6.0;
    if (kart.isPlayer) {
      state.message = "BUBBLE SHIELD!";
      state.messageT = 1.2;
    }
  } else if (item === 'star') {
    kart.starT = 5.0;
    kart.boostT = 2.0;
    if (kart.isPlayer) {
      state.message = "COMET STAR!";
      state.messageT = 1.5;
    }
  } else if (item === 'storm') {
    for (const k of state.karts) {
      if (k.place < kart.place) {
        if (k.shieldT <= 0 && k.starT <= 0 && k.phoenixT <= 0 && k.invulnerableT <= 0) {
          k.slowT = 2.2;
          k.spinT = 0.5;
        }
      }
    }
    if (kart.isPlayer) {
      state.message = "STORM BELL!";
      state.messageT = 1.5;
    }
  } else if (item === 'triple_boost') {
    kart.boostT = 1.5;
    kart.tripleBoost = 2;
    if (kart.isPlayer) {
      state.message = "TRIPLE TURBO!";
      state.messageT = 1.2;
    }
  } else if (item === 'magnet') {
    kart.magnetT = 4.5;
    if (kart.isPlayer) {
      state.message = "DRAFT MAGNET!";
      state.messageT = 1.2;
    }
  } else if (item === 'frost_patch') {
    state.frostPatches.push({
      x: kart.x - Math.cos(kart.angle) * 35,
      y: kart.y - Math.sin(kart.angle) * 35
    });
    if (kart.isPlayer) {
      state.message = "FROST TRAP!";
      state.messageT = 1.2;
    }
  } else if (item === 'rocket_ride') {
    kart.rocketT = 3.5;
    kart.starT = 4.0;
    kart.boostT = 3.5;
    if (kart.isPlayer) {
      state.message = "BULLET ROCKET!";
      state.messageT = 1.5;
    }
  } else if (item === 'coin_magnet') {
    kart.coinMagnetT = 6.0;
    kart.boostT = 1.5;
    if (kart.isPlayer) {
      state.message = "RING MAGNET!";
      state.messageT = 1.2;
    }
  } else if (item === 'mirror_shield') {
    kart.mirrorT = 8.0;
    kart.shieldT = 8.0;
    if (kart.isPlayer) {
      state.message = "MIRROR BARRIER!";
      state.messageT = 1.2;
    }
  } else if (item === 'meteor_shower') {
    for (const k of state.karts) {
      if (k.place < kart.place) {
        state.meteorTargets.push({
          x: k.x,
          y: k.y,
          target: k,
          timer: 1.2
        });
      }
    }
    if (state.meteorTargets.length === 0) {
      for (const k of state.karts) {
        if (k.place === 1 && k !== kart) {
          state.meteorTargets.push({
            x: k.x,
            y: k.y,
            target: k,
            timer: 1.2
          });
          break;
        }
      }
    }
    if (kart.isPlayer) {
      state.message = "METEOR SHOWER!";
      state.messageT = 1.5;
    }
  } else if (item === 'warp_gate') {
    kart.progress += 350;
    while (kart.sampleIdx < state.track.samples.length - 1 && state.track.samples[kart.sampleIdx + 1].s <= kart.progress) {
      kart.sampleIdx++;
    }
    const sample = state.track.samples[kart.sampleIdx % state.track.samples.length];
    kart.x = sample.x + sample.nx * kart.aiOffset;
    kart.y = sample.y + sample.ny * kart.aiOffset;
    kart.boostT = Math.max(kart.boostT, 1.5);
    if (kart.isPlayer) {
      state.message = "WARP GATE!";
      state.messageT = 1.5;
    }
  } else if (item === 'magnet_storm') {
    for (const k of state.karts) {
      if (k !== kart && Math.hypot(k.x - kart.x, k.y - kart.y) < 320) {
        const angle = Math.atan2(k.y - kart.y, k.x - kart.x) + (state.rng() > 0.5 ? Math.PI/2 : -Math.PI/2);
        k.x += Math.cos(angle) * 70;
        k.y += Math.sin(angle) * 70;
        k.spinT = Math.max(k.spinT, 0.8);
      }
    }
    if (kart.isPlayer) {
      state.message = "MAGNET STORM!";
      state.messageT = 1.5;
    }
  } else if (item === 'phoenix_wings') {
    kart.phoenixT = 5.0;
    kart.boostT = Math.max(kart.boostT, 2.0);
    if (kart.isPlayer) {
      state.message = "PHOENIX WINGS!";
      state.messageT = 1.5;
    }
  } else if (item === 'comet_trail_charge') {
    kart.trailCharge = 1.0;
    kart.slingshotT = 2.2;
    kart.boostT = Math.max(kart.boostT, 2.2);
    kart.invulnerableT = 2.0;
    kart.trailCharge = 0;
    if (kart.isPlayer) {
      state.message = "COMET TRAIL CHARGE!";
      state.messageT = 1.5;
    }
  } else if (item === 'gravity_well') {
    state.gravityWells.push({
      x: kart.x + Math.cos(kart.angle) * 100,
      y: kart.y + Math.sin(kart.angle) * 100,
      radius: 120,
      timer: 5.0
    });
    for (const k of state.karts) {
      if (k.place < kart.place && Math.hypot(k.x - kart.x, k.y - kart.y) < 350) {
        if (k.shieldT <= 0 && k.starT <= 0 && k.phoenixT <= 0 && k.invulnerableT <= 0) {
          k.slowT = Math.max(k.slowT, 2.5);
          k.speed *= 0.6;
        }
      }
    }
    if (kart.isPlayer) {
      state.message = "GRAVITY WELL!";
      state.messageT = 1.5;
    }
  } else if (item === 'starlight_sprint') {
    kart.starlightT = 6.0;
    kart.boostT = Math.max(kart.boostT, 3.0);
    if (kart.isPlayer) {
      state.message = "STARLIGHT SPRINT!";
      state.messageT = 1.5;
    }
  } else if (item === 'tidal_wave') {
    for (const k of state.karts) {
      if (k !== kart && Math.hypot(k.x - kart.x, k.y - kart.y) < 320) {
        const perp = kart.angle + (state.rng() > 0.5 ? Math.PI / 2 : -Math.PI / 2);
        k.x += Math.cos(perp) * 110;
        k.y += Math.sin(perp) * 110;
        if (k.shieldT <= 0 && k.starT <= 0 && k.phoenixT <= 0 && k.invulnerableT <= 0) {
          k.spinT = Math.max(k.spinT, 1.2);
          k.slowT = Math.max(k.slowT, 2.0);
        }
      }
    }
    if (kart.isPlayer) {
      state.message = "TIDAL WAVE!";
      state.messageT = 1.5;
    }
  }
}

export function stepRace(state, input, dt) {
  dt = Math.min(dt || 0.016, 1 / 30);

  // Phase handling
  if (state.phase === 'countdown') {
    state.countT -= dt;
    if (state.countT > 2.2) {
      state.message = '3';
      state.messageT = 0.5;
    } else if (state.countT > 1.2) {
      state.message = '2';
      state.messageT = 0.5;
    } else if (state.countT > 0.2) {
      state.message = '1';
      state.messageT = 0.5;
    } else if (state.countT > -0.8) {
      state.message = 'GO!';
      state.messageT = 1.0;
      state.phase = 'race';
    }
  } else if (state.phase === 'race') {
    state.time += dt;
  }

  state.messageT = Math.max(0, state.messageT - dt);
  if (state.messageT === 0 && state.phase === 'race' && state.message === 'GO!') {
    state.message = '';
  }

  // Update pickups respawn
  for (const p of state.pickups) {
    if (p.taken) {
      p.respawnT -= dt;
      if (p.respawnT <= 0) p.taken = false;
    }
  }

  // Update meteor targets
  for (let i = state.meteorTargets.length - 1; i >= 0; i--) {
    const mt = state.meteorTargets[i];
    mt.timer -= dt;
    if (mt.target && !mt.target.finished) {
      mt.x = mt.target.x;
      mt.y = mt.target.y;
    }
    if (mt.timer <= 0) {
      const target = mt.target;
      if (target && !target.finished) {
        if (target.shieldT <= 0 && target.starT <= 0 && target.phoenixT <= 0) {
          target.spinT = Math.max(target.spinT, 1.3);
          target.slowT = Math.max(target.slowT, 2.0);
          if (target.isPlayer) {
            state.message = "METEOR HIT!";
            state.messageT = 1.2;
          }
        }
      }
      state.meteorTargets.splice(i, 1);
    }
  }

  // Update projectiles
  for (let i = state.projectiles.length - 1; i >= 0; i--) {
    const proj = state.projectiles[i];
    const target = proj.target;
    if (!target || target.finished) {
      state.projectiles.splice(i, 1);
      continue;
    }
    // Check mirror barrier reflection
    if (target.mirrorT > 0) {
      proj.target = proj.fromKart;
      proj.fromKart = target;
      target.mirrorT = 0;
      if (target.isPlayer) {
        state.message = "REFLECTED!";
        state.messageT = 1.2;
      }
    }

    const dx = target.x - proj.x;
    const dy = target.y - proj.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 20) {
      if (target.shieldT <= 0 && target.starT <= 0 && target.phoenixT <= 0 && target.invulnerableT <= 0) {
        target.spinT = Math.max(target.spinT, 1.3);
        if (target.isPlayer) {
          state.message = "You got spun!";
          state.messageT = 1.5;
        }
      }
      state.projectiles.splice(i, 1);
    } else {
      proj.x += (dx / dist) * proj.speed * dt;
      proj.y += (dy / dist) * proj.speed * dt;
    }
  }

  // Update gravity wells
  if (!state.gravityWells) state.gravityWells = [];
  for (let i = state.gravityWells.length - 1; i >= 0; i--) {
    const gw = state.gravityWells[i];
    gw.timer -= dt;
    if (gw.timer <= 0) {
      state.gravityWells.splice(i, 1);
      continue;
    }
    for (const k of state.karts) {
      if (!k.finished && Math.hypot(k.x - gw.x, k.y - gw.y) < gw.radius) {
        k.speed *= 0.95;
        k.slowT = Math.max(k.slowT, 1.0);
        gw.x += (k.x - gw.x) * 0.1 * dt;
        gw.y += (k.y - gw.y) * 0.1 * dt;
      }
    }
  }

  // Update karts
  const def = state.def;
  for (const kart of state.karts) {
    kart.boostT = Math.max(0, kart.boostT - dt);
    kart.spinT = Math.max(0, kart.spinT - dt);
    kart.shieldT = Math.max(0, kart.shieldT - dt);
    kart.starT = Math.max(0, kart.starT - dt);
    kart.slowT = Math.max(0, kart.slowT - dt);
    kart.magnetT = Math.max(0, kart.magnetT - dt);
    kart.rocketT = Math.max(0, kart.rocketT - dt);
    kart.coinMagnetT = Math.max(0, kart.coinMagnetT - dt);
    kart.mirrorT = Math.max(0, kart.mirrorT - dt);
    kart.phoenixT = Math.max(0, kart.phoenixT - dt);
    kart.slingshotT = Math.max(0, kart.slingshotT - dt);
    kart.invulnerableT = Math.max(0, kart.invulnerableT - dt);
    kart.starlightT = Math.max(0, kart.starlightT - dt);

    if (kart.invulnerableT > 0 || kart.shieldT > 0 || kart.starT > 0 || kart.phoenixT > 0) {
      kart.slowT = 0;
      kart.spinT = 0;
    }

    // Comet trail slipstream check
    let drafting = false;
    let bestRival = null;
    let minRivalDist = 160;

    if (!kart.finished && state.phase === 'race') {
      for (const rival of state.karts) {
        if (rival === kart || rival.finished) continue;
        const dist = Math.hypot(rival.x - kart.x, rival.y - kart.y);
        if (dist < minRivalDist) {
          const headingDiff = Math.abs(Math.atan2(Math.sin(rival.angle - kart.angle), Math.cos(rival.angle - kart.angle)));
          const progressDiff = rival.progress - kart.progress;
          if (progressDiff >= -20 && progressDiff < 200 && headingDiff < 0.9) {
            const rx = Math.cos(rival.angle);
            const ry = Math.sin(rival.angle);
            const toKartX = kart.x - rival.x;
            const toKartY = kart.y - rival.y;
            const dot = toKartX * rx + toKartY * ry;
            if (dot <= 20) {
              minRivalDist = dist;
              bestRival = rival;
              drafting = true;
            }
          }
        }
      }
    }

    if (drafting && bestRival) {
      kart.draftingTarget = bestRival;
      kart.trailCharge = Math.min(1.0, kart.trailCharge + dt / 1.5);
      if (kart.trailCharge >= 1.0) {
        kart.trailCharge = 0;
        kart.slingshotT = 2.2;
        kart.boostT = Math.max(kart.boostT, 2.2);
        kart.invulnerableT = 1.5;
        if (kart.isPlayer) {
          state.message = "COMET SLINGSHOT!";
          state.messageT = 1.2;
        }
      }
    } else {
      kart.draftingTarget = null;
      kart.trailCharge = Math.max(0, kart.trailCharge - dt * 1.0);
    }

    // Triple turbo sequential trigger
    if (kart.boostT <= 0 && kart.tripleBoost > 0) {
      kart.boostT = 1.4;
      kart.tripleBoost--;
    }

    // Draft magnet pull
    if (kart.magnetT > 0) {
      let targetAhead = null;
      let minDiff = Infinity;
      for (const k of state.karts) {
        if (k !== kart && k.progress > kart.progress) {
          const diff = k.progress - kart.progress;
          if (diff < minDiff) {
            minDiff = diff;
            targetAhead = k;
          }
        }
      }
      if (targetAhead) {
        const angleToTarget = Math.atan2(targetAhead.y - kart.y, targetAhead.x - kart.x);
        kart.angle += (angleToTarget - kart.angle) * 3.0 * dt;
        kart.speed += 70 * dt;
      }
    }

    // Ring magnet pickup attraction
    if (kart.coinMagnetT > 0) {
      kart.boostT = Math.max(kart.boostT, dt + 0.1);
      for (const p of state.pickups) {
        if (p.taken && Math.hypot(p.x - kart.x, p.y - kart.y) < 130) {
          if (!kart.item) {
            p.taken = false;
            p.respawnT = 0;
          }
        }
      }
    }

    if (kart.finished) {
      kart.speed *= 0.95;
      kart.x += Math.cos(kart.angle) * kart.speed * dt;
      kart.y += Math.sin(kart.angle) * kart.speed * dt;
      continue;
    }

    const racer = kart.racer;
    let topSpeed = racer.topSpeed;
    if (kart.boostT > 0 || kart.starT > 0 || kart.slingshotT > 0) topSpeed *= 1.45;
    if (kart.starlightT > 0) topSpeed *= 1.35;
    if (kart.rocketT > 0) topSpeed *= 1.9;
    if (kart.phoenixT > 0) topSpeed *= 1.3;
    
    if (kart.offroad) {
      if (kart.phoenixT > 0) {
        // Phoenix wings ignores offroad slowdown
      } else {
        topSpeed *= 0.45;
      }
    }
    if (kart.slowT > 0) topSpeed *= 0.55;

    // Weather effects on physics
    const weather = state.activeWeather;
    if (weather === 'volcanic-ash') {
      topSpeed *= 0.94;
    }

    let accel = racer.accel * 130;
    let steerRate = 3.2 * racer.handling;
    if (kart.starlightT > 0) {
      steerRate *= 1.4;
    }
    if (weather === 'rain' || weather === 'snow') {
      steerRate *= 0.85;
    }

    if (kart.isPlayer && state.phase === 'race') {
      const up = input.up;
      const down = input.down;
      const left = input.left;
      const right = input.right;
      const driftKey = input.drift;
      const itemKey = input.item;

      if (itemKey && kart.item) {
        useItem(state, kart);
      }

      if (kart.spinT > 0) {
        kart.angle += 12 * dt;
        kart.speed *= 0.92;
      } else {
        if (up) {
          kart.speed += accel * dt;
        } else if (down) {
          kart.speed -= accel * 160 * dt;
        } else {
          kart.speed *= 0.96; // friction
        }

        let steer = 0;
        if (left) steer = -1;
        if (right) steer = 1;

        if (driftKey && steer !== 0 && Math.abs(kart.speed) > 120) {
          kart.drift = steer;
          kart.driftCharge += dt;
          steer *= 1.5;
          if (state.rng() < 0.4) {
            state.particles.push({
              x: kart.x - Math.cos(kart.angle) * 15,
              y: kart.y - Math.sin(kart.angle) * 15,
              vx: (state.rng() - 0.5) * 30,
              vy: (state.rng() - 0.5) * 30,
              life: 0.3,
              color: kart.driftCharge > 0.55 ? '#00FFFF' : '#FFA500',
              size: 3
            });
          }
        } else {
          if (kart.drift !== 0 && kart.driftCharge > 0.55) {
            kart.boostT = 1.2;
            state.message = "DRIFT BOOST!";
            state.messageT = 1.0;
          }
          kart.drift = 0;
          kart.driftCharge = 0;
        }

        kart.angle += steer * steerRate * (kart.speed / topSpeed) * dt;
      }
    } else if (!kart.isPlayer) {
      // AI Logic
      if (state.phase === 'race') {
        if (kart.item) {
          kart.aiItemDelay -= dt;
          if (kart.aiItemDelay <= 0) {
            useItem(state, kart);
            kart.aiItemDelay = 2 + state.rng() * 3;
          }
        }

        const targetSampleIdx = (kart.sampleIdx + 18) % state.track.samples.length;
        const targetSample = state.track.samples[targetSampleIdx];
        
        let hazardAvoidX = 0;
        let hazardAvoidY = 0;
        for (const s of state.slicks) {
          if (Math.hypot(s.x - kart.x, s.y - kart.y) < 120) {
            hazardAvoidX += (kart.x - s.x) * 0.5;
            hazardAvoidY += (kart.y - s.y) * 0.5;
          }
        }
        for (const f of state.frostPatches) {
          if (Math.hypot(f.x - kart.x, f.y - kart.y) < 120) {
            hazardAvoidX += (kart.x - f.x) * 0.5;
            hazardAvoidY += (kart.y - f.y) * 0.5;
          }
        }

        const targetX = targetSample.x + targetSample.nx * kart.aiOffset + hazardAvoidX;
        const targetY = targetSample.y + targetSample.ny * kart.aiOffset + hazardAvoidY;

        const desiredAngle = Math.atan2(targetY - kart.y, targetX - kart.x);
        let angleDiff = desiredAngle - kart.angle;
        while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
        while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;

        if (kart.spinT > 0) {
          kart.angle += 10 * dt;
          kart.speed *= 0.9;
        } else {
          if (kart.rocketT > 0) {
            kart.angle += angleDiff * 6.0 * dt;
          } else {
            kart.angle += Math.max(-steerRate, Math.min(steerRate, angleDiff * 4)) * dt;
          }
          
          let aiTop = topSpeed * kart.aiSkill;
          if (kart.place > 6) aiTop *= 1.08;
          if (kart.place === 1) aiTop *= 0.94;

          if (kart.speed < aiTop) {
            kart.speed += accel * dt;
          } else {
            kart.speed *= 0.98;
          }
        }
      }
    }

    kart.speed = Math.max(-80, Math.min(topSpeed * 1.5, kart.speed));
    kart.x += Math.cos(kart.angle) * kart.speed * dt;
    kart.y += Math.sin(kart.angle) * kart.speed * dt;

    // Sandstorm wind gusts
    if (weather === 'sandstorm' && state.phase === 'race') {
      const windForce = Math.sin(state.time * 4 + kart.i) * 30;
      const nearestSampleForWind = state.track.samples[kart.sampleIdx];
      if (nearestSampleForWind) {
        kart.x += nearestSampleForWind.nx * windForce * dt;
        kart.y += nearestSampleForWind.ny * windForce * dt;
      }
    }

    // Road & Boundary test
    const nearest = nearestSample(state.track, kart.x, kart.y, kart.sampleIdx);
    kart.sampleIdx = nearest.idx;
    let onRoad = nearest.dist <= state.track.width / 2;
    if (!onRoad && def.shortcut) {
      const sc = def.shortcut;
      if (distToSegment(kart.x, kart.y, sc.from[0], sc.from[1], sc.to[0], sc.to[1]) <= sc.width / 2) {
        onRoad = true;
        if ((kart.boostT > 0 || kart.drift !== 0 || kart.starT > 0 || kart.rocketT > 0) && kart._shortcutLap !== kart.lap) {
          kart.progress += 120;
          kart.boostT = Math.max(kart.boostT, 1.0);
          kart._shortcutLap = kart.lap;
          if (kart.isPlayer) {
            state.message = "SHORTCUT BOOST!";
            state.messageT = 1.2;
          }
        }
      }
    }
    kart.offroad = !onRoad;

    const maxLimit = state.track.width / 2 + 75;
    if (nearest.dist > maxLimit && (!def.shortcut || distToSegment(kart.x, kart.y, def.shortcut.from[0], def.shortcut.from[1], def.shortcut.to[0], def.shortcut.to[1]) > def.shortcut.width / 2)) {
      kart.x = nearest.sample.x - nearest.sample.nx * (state.track.width / 2 - 15) * Math.sign((kart.x - nearest.sample.x)*nearest.sample.nx + (kart.y - nearest.sample.y)*nearest.sample.ny);
      kart.y = nearest.sample.y - nearest.sample.ny * (state.track.width / 2 - 15);
      if (kart.speed > 180) {
        kart.spinT = Math.max(kart.spinT, 0.9);
      }
      kart.speed *= 0.4;
    }

    // Progress update
    const prevIdx = kart._prevSampleIdx !== undefined ? kart._prevSampleIdx : nearest.idx;
    let dIdx = nearest.idx - prevIdx;
    const nSamples = state.track.samples.length;
    if (dIdx > nSamples / 2) dIdx -= nSamples;
    else if (dIdx < -nSamples / 2) dIdx += nSamples;

    if (dIdx !== 0) {
      const currS = state.track.samples[nearest.idx].s;
      const prevS = state.track.samples[prevIdx].s;
      let ds = currS - prevS;
      if (dIdx < 0 && currS > prevS) {
        ds = (state.track.total - prevS) + currS;
      } else if (dIdx > 0 && currS < prevS) {
        ds = currS + (state.track.total - prevS);
      }

      const cap = kart.speed * dt * 1.6 + 3;
      if (Math.abs(ds) <= cap) {
        kart.progress += ds;
      }
      kart._prevSampleIdx = nearest.idx;
    }

    const oldLap = kart.lap;
    kart.lap = Math.max(1, Math.floor(kart.progress / state.track.total) + 1);
    if (kart.lap > oldLap && kart.lap <= def.laps) {
      if (kart.isPlayer) {
        if (kart.lap === def.laps) {
          state.message = "FINAL LAP!";
          state.messageT = 2.5;
        } else {
          state.message = `LAP ${kart.lap}`;
          state.messageT = 2.0;
        }
      }
    }

    if (kart.lap > def.laps && !kart.finished) {
      kart.finished = true;
      kart.finishTime = state.time;
      if (kart.isPlayer) {
        state.message = "FINISH!";
        state.messageT = 6.0;
        for (let c = 0; c < 80; c++) {
          state.particles.push({
            x: kart.x,
            y: kart.y,
            vx: (state.rng() - 0.5) * 250,
            vy: (state.rng() - 0.5) * 250,
            life: 2.0 + state.rng() * 1.5,
            color: ['#FF0055', '#00FFFF', '#FFD700', '#00FF66', '#9933FF'][Math.floor(state.rng() * 5)],
            size: 5
          });
        }
      }
    }

    // Pickups collision
    if (!kart.item && state.phase === 'race') {
      for (const p of state.pickups) {
        if (!p.taken && Math.hypot(p.x - kart.x, p.y - kart.y) < 28) {
          p.taken = true;
          p.respawnT = 4.0;
          awardItem(state, kart);
          if (kart.isPlayer) {
            for (let sp = 0; sp < 12; sp++) {
              state.particles.push({
                x: p.x,
                y: p.y,
                vx: (state.rng() - 0.5) * 120,
                vy: (state.rng() - 0.5) * 120,
                life: 0.6,
                color: '#FFD700',
                size: 3
              });
            }
          }
          break;
        }
      }
    }

    // Boost pads collision
    for (const bp of state.boostPads) {
      if (Math.hypot(bp.x - kart.x, bp.y - kart.y) < 35) {
        kart.boostT = Math.max(kart.boostT, 1.2);
      }
    }

    // Slicks collision
    for (let sIdx = state.slicks.length - 1; sIdx >= 0; sIdx--) {
      const slick = state.slicks[sIdx];
      if (Math.hypot(slick.x - kart.x, slick.y - kart.y) < 25) {
        if (kart.shieldT <= 0 && kart.starT <= 0 && kart.phoenixT <= 0) {
          kart.spinT = Math.max(kart.spinT, 1.3);
          kart.speed *= 0.5;
          if (kart.isPlayer) {
            state.message = "SPIN OUT!";
            state.messageT = 1.0;
          }
        }
        state.slicks.splice(sIdx, 1);
      }
    }

    // Frost patches collision
    for (let fIdx = state.frostPatches.length - 1; fIdx >= 0; fIdx--) {
      const frost = state.frostPatches[fIdx];
      if (Math.hypot(frost.x - kart.x, frost.y - kart.y) < 25) {
        if (kart.shieldT <= 0 && kart.starT <= 0 && kart.phoenixT <= 0) {
          kart.spinT = Math.max(kart.spinT, 1.3);
          kart.slowT = 2.5;
          if (kart.isPlayer) {
            state.message = "FROZEN!";
            state.messageT = 1.2;
          }
        }
        state.frostPatches.splice(fIdx, 1);
      }
    }
  }

  // Kart-kart collisions
  for (let i = 0; i < state.karts.length; i++) {
    for (let j = i + 1; j < state.karts.length; j++) {
      const k1 = state.karts[i];
      const k2 = state.karts[j];
      const dx = k2.x - k1.x;
      const dy = k2.y - k1.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 36 && dist > 0) {
        const nx = dx / dist;
        const ny = dy / dist;
        const overlap = 36 - dist;

        k1.x -= nx * overlap * 0.5;
        k1.y -= ny * overlap * 0.5;
        k2.x += nx * overlap * 0.5;
        k2.y += ny * overlap * 0.5;

        const tempSpeed = k1.speed;
        k1.speed = k2.speed * 0.8 + tempSpeed * 0.2;
        k2.speed = tempSpeed * 0.8 + k2.speed * 0.2;

        if (k1.starT > 0 && k2.shieldT <= 0 && k2.starT <= 0 && k2.phoenixT <= 0) {
          k2.spinT = Math.max(k2.spinT, 1.3);
        } else if (k2.starT > 0 && k1.shieldT <= 0 && k1.starT <= 0 && k1.phoenixT <= 0) {
          k1.spinT = Math.max(k1.spinT, 1.3);
        }
      }
    }
  }

  // Update standings / places
  standings(state);

  // Update particles
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const pt = state.particles[i];
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.life -= dt;
    if (pt.life <= 0) {
      state.particles.splice(i, 1);
    }
  }
  if (state.particles.length > 400) {
    state.particles.splice(0, state.particles.length - 400);
  }

  // Check race completion
  const allFinished = state.karts.every(k => k.finished);
  const player = state.karts[0];
  const playerFinishedPlus6 = player.finished && (state.time - player.finishTime > 6.0);

  if ((allFinished || playerFinishedPlus6) && state.phase !== 'results') {
    state.phase = 'results';
    const finalStandings = standings(state);
    state.results = finalStandings;
    for (let i = 0; i < finalStandings.length; i++) {
      const k = finalStandings[i];
      const pts = CUP_POINTS[i] || 0;
      state.cupPoints[k.i] = (state.cupPoints[k.i] || 0) + pts;
    }
  }

  return state;
}
