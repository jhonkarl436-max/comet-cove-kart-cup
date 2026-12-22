import { TRACKS, RACERS, ITEMS, CUP_POINTS } from './config.js';
import { buildTrack, nearestSample, standings } from './world.js';

function drawText(ctx, text, x, y, font, fill, align = 'left', baseline = 'middle', shadowColor = 'rgba(0,0,0,0.8)') {
  ctx.save();
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.lineWidth = 4;
  ctx.strokeStyle = shadowColor;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r, fillStyle, strokeStyle, lineWidth = 2) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fillStyle) {
    ctx.fillStyle = fillStyle;
    ctx.fill();
  }
  if (strokeStyle) {
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = strokeStyle;
    ctx.stroke();
  }
}

export function draw(ctx, W, H, state, ui) {
  const time = ui && ui.time !== undefined ? ui.time : (state && state.time ? state.time : 0);
  const isMenu = ui && ui.screen === 'menu';
  const isResults = (ui && ui.screen === 'results') || (state && state.phase === 'results');
  
  const trackIdx = state && state.trackIdx !== undefined ? state.trackIdx : (ui && ui.menuTrack !== undefined ? ui.menuTrack : 0);
  const trackDef = (state && state.def) ? state.def : (TRACKS[trackIdx] || TRACKS[0]);
  const track = (state && state.track) ? state.track : buildTrack(trackDef);
  const samples = track.samples || [];
  const s0 = samples[0] || { x: 950, y: 1250, tx: 1, ty: 0, nx: 0, ny: -1 };

  // 1. Camera & Sky
  ctx.save();
  ctx.fillStyle = trackDef.theme.sky || '#87CEEB';
  ctx.fillRect(0, 0, W, H);

  let camX = 950, camY = 700, zoom = W / 950;
  if (isMenu) {
    camX = s0.x - s0.tx * 35;
    camY = s0.y - s0.ty * 35;
    zoom = W / 780;
  } else {
    if (!state._cam) state._cam = { x: s0.x, y: s0.y };
    const player = state && state.karts && state.karts[0] ? state.karts[0] : { x: s0.x, y: s0.y, angle: 0, speed: 0 };
    const targetX = player.x + Math.cos(player.angle) * Math.min(180, player.speed * 0.3);
    const targetY = player.y + Math.sin(player.angle) * Math.min(180, player.speed * 0.3);
    state._cam.x += (targetX - state._cam.x) * 0.12;
    state._cam.y += (targetY - state._cam.y) * 0.12;
    camX = state._cam.x;
    camY = state._cam.y;
    zoom = W / 950;
  }

  ctx.save();
  ctx.translate(W / 2, H / 2);
  ctx.scale(zoom, zoom);
  ctx.translate(-camX, -camY);

  // --- 1. Ground & Decor ---
  ctx.fillStyle = trackDef.theme.ground || '#4CAF50';
  ctx.fillRect(-600, -600, 3100, 2600);

  // Ground alt patches & decor (deterministic by grid cell)
  ctx.fillStyle = trackDef.theme.groundAlt || '#388E3C';
  const cellSize = 180;
  for (let gx = -600; gx < 3100; gx += cellSize) {
    for (let gy = -600; gy < 2600; gy += cellSize) {
      // Simple hash
      const hVal = Math.sin(gx * 12.9898 + gy * 78.233) * 43758.5453;
      const frac = hVal - Math.floor(hVal);
      if (frac < 0.35) {
        ctx.beginPath();
        ctx.arc(gx + cellSize/2, gy + cellSize/2, cellSize * 0.4, 0, Math.PI * 2);
        ctx.fill();
      }

      // Decor off-road
      // Check distance to track samples
      let nearTrack = false;
      const cx = gx + cellSize/2;
      const cy = gy + cellSize/2;
      for (let i = 0; i < samples.length; i += 15) {
        const s = samples[i];
        if (Math.hypot(s.x - cx, s.y - cy) < track.width * 0.85) {
          nearTrack = true;
          break;
        }
      }

      if (!nearTrack && frac > 0.45) {
        const decorType = trackDef.theme.decor || 'palm';
        ctx.save();
        ctx.translate(cx, cy);
        if (decorType === 'palm') {
          // Palm tree
          ctx.fillStyle = '#8B5A2B';
          ctx.fillRect(-4, -4, 8, 30);
          ctx.fillStyle = '#2E8B57';
          for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 3) {
            ctx.beginPath();
            ctx.ellipse(Math.cos(angle)*18, Math.sin(angle)*18 - 10, 16, 8, angle, 0, Math.PI*2);
            ctx.fill();
          }
        } else if (decorType === 'rock') {
          // Gray volcanic rock polygon
          ctx.fillStyle = '#555555';
          ctx.beginPath();
          ctx.moveTo(-15, 10);
          ctx.lineTo(-5, -18);
          ctx.lineTo(12, -10);
          ctx.lineTo(18, 12);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = '#333333';
          ctx.lineWidth = 2;
          ctx.stroke();
        } else if (decorType === 'lamp') {
          // Glowing lamp post
          ctx.fillStyle = '#222222';
          ctx.fillRect(-3, -20, 6, 40);
          ctx.beginPath();
          ctx.arc(0, -22, 8, 0, Math.PI * 2);
          ctx.fillStyle = trackDef.theme.accent || '#00FFFF';
          ctx.shadowColor = trackDef.theme.accent || '#00FFFF';
          ctx.shadowBlur = 12;
          ctx.fill();
        } else {
          // Crate / Barrel
          ctx.fillStyle = '#CD853F';
          ctx.fillRect(-12, -12, 24, 24);
          ctx.strokeStyle = '#8B4513';
          ctx.lineWidth = 2;
          ctx.strokeRect(-12, -12, 24, 24);
        }
        ctx.restore();
      }
    }
  }

  // Subtle vignette / atmosphere
  if (!isMenu) {
    ctx.strokeStyle = 'rgba(0,0,0,0.15)';
    ctx.lineWidth = 80;
    ctx.strokeRect(-500, -500, 2900, 2400);
  }

  // --- 2. Shortcut ---
  if (trackDef.shortcut) {
    const sc = trackDef.shortcut;
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = sc.width;
    ctx.setLineDash([16, 16]);
    ctx.beginPath();
    ctx.moveTo(sc.from[0], sc.from[1]);
    ctx.lineTo(sc.to[0], sc.to[1]);
    ctx.stroke();
    ctx.restore();

    // Shortcut sign
    const midX = (sc.from[0] + sc.to[0]) / 2;
    const midY = (sc.from[1] + sc.to[1]) / 2;
    drawText(ctx, "⚡ SHORTCUT ⚡", midX, midY - 25, "bold 16px sans-serif", "#FFD700", "center");
  }

  // --- 3. Track Ribbon ---
  if (samples.length > 1) {
    // Edge stripes (under ribbon)
    ctx.beginPath();
    ctx.moveTo(samples[0].x, samples[0].y);
    for (let i = 1; i < samples.length; i++) {
      ctx.lineTo(samples[i].x, samples[i].y);
    }
    ctx.closePath();

    ctx.lineWidth = track.width + 16;
    ctx.strokeStyle = trackDef.theme.edgeA || '#FFFFFF';
    ctx.setLineDash([46, 46]);
    ctx.stroke();

    ctx.strokeStyle = trackDef.theme.edgeB || '#FF5722';
    ctx.lineDashOffset = 46;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.lineDashOffset = 0;

    // Main road ribbon
    ctx.lineWidth = track.width;
    ctx.strokeStyle = trackDef.theme.road || '#555555';
    ctx.beginPath();
    ctx.moveTo(samples[0].x, samples[0].y);
    for (let i = 1; i < samples.length; i++) {
      ctx.lineTo(samples[i].x, samples[i].y);
    }
    ctx.closePath();
    ctx.stroke();

    // Inner asphalt shading
    ctx.lineWidth = track.width * 0.86;
    ctx.strokeStyle = trackDef.theme.roadAlt || '#444444';
    ctx.stroke();

    // Center dashed line
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.setLineDash([24, 24]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Racing line hint (faint dotted ideal line through corners)
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(0, 255, 255, 0.22)';
    ctx.setLineDash([6, 12]);
    ctx.beginPath();
    // Offset slightly for dynamic racing line
    for (let i = 0; i < samples.length; i += 2) {
      const s = samples[i];
      const off = Math.sin(i * 0.15) * (track.width * 0.25);
      const lx = s.x + s.nx * off;
      const ly = s.y + s.ny * off;
      if (i === 0) ctx.moveTo(lx, ly);
      else ctx.lineTo(lx, ly);
    }
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // --- 4. Start / Finish Line & Gantry & Grid Slots ---
  if (s0) {
    // Grid slot outlines behind start
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      const row = Math.floor(i / 2);
      const col = i % 2;
      const colOffset = (col === 0 ? 1 : -1) * 35;
      const backDist = 20 + row * 40;
      const gx = s0.x - s0.tx * backDist + s0.nx * colOffset;
      const gy = s0.y - s0.ty * backDist + s0.ny * colOffset;
      ctx.strokeRect(gx - 22, gy - 14, 44, 28);
    }
    ctx.restore();

    // Checker band across road at sample 0
    const halfW = track.width / 2;
    const p1x = s0.x + s0.nx * halfW;
    const p1y = s0.y + s0.ny * halfW;
    const p2x = s0.x - s0.nx * halfW;
    const p2y = s0.y - s0.ny * halfW;

    ctx.save();
    ctx.lineWidth = 14;
    ctx.strokeStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(p1x, p1y);
    ctx.lineTo(p2x, p2y);
    ctx.stroke();

    ctx.strokeStyle = '#000000';
    ctx.setLineDash([12, 12]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Gantry posts & FINISH banner
    ctx.save();
    ctx.fillStyle = '#222222';
    ctx.fillRect(p1x - 6, p1y - 50, 12, 60);
    ctx.fillRect(p2x - 6, p2y - 50, 12, 60);
    
    ctx.fillStyle = '#FFD700';
    ctx.fillRect(p2x - 20, p2y - 55, Math.hypot(p1x-p2x, p1y-p2y) + 40, 28);
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2;
    ctx.strokeRect(p2x - 20, p2y - 55, Math.hypot(p1x-p2x, p1y-p2y) + 40, 28);

    drawText(ctx, "🏁 FINISH 🏁", s0.x, s0.y - 41, "bold 16px sans-serif", "#000000", "center");
    ctx.restore();
  }

  // --- 5. Boost Pads, Item Boxes, Slicks, Projectiles ---
  if (state && state.boostPads) {
    for (const bp of state.boostPads) {
      ctx.save();
      ctx.translate(bp.x, bp.y);
      ctx.rotate(bp.angle);
      ctx.fillStyle = '#00FFFF';
      ctx.shadowColor = '#00FFFF';
      ctx.shadowBlur = 15;
      ctx.beginPath();
      ctx.moveTo(-18, -12);
      ctx.lineTo(0, -22);
      ctx.lineTo(18, -12);
      ctx.lineTo(10, -12);
      ctx.lineTo(0, -17);
      ctx.lineTo(-10, -12);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  if (state && state.pickups) {
    for (const p of state.pickups) {
      if (p.taken) continue;
      ctx.save();
      ctx.translate(p.x, p.y + Math.sin(time * 6 + p.x) * 4);
      const hue = (time * 120 + p.x) % 360;
      const boxColor = `hsl(${hue}, 100%, 55%)`;
      ctx.shadowColor = boxColor;
      ctx.shadowBlur = 16;
      roundRect(ctx, -14, -14, 28, 28, 8, boxColor, '#FFFFFF', 3);
      drawText(ctx, "?", 0, 0, "bold 18px sans-serif", "#FFFFFF", "center");
      ctx.restore();
    }
  }

  if (state && state.slicks) {
    for (const slick of state.slicks) {
      ctx.save();
      ctx.translate(slick.x, slick.y);
      ctx.fillStyle = '#111111';
      ctx.beginPath();
      ctx.ellipse(0, 0, 18, 12, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.beginPath();
      ctx.ellipse(-4, -3, 6, 3, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  if (state && state.projectiles) {
    for (const proj of state.projectiles) {
      ctx.save();
      ctx.translate(proj.x, proj.y);
      ctx.fillStyle = '#9400D3';
      ctx.shadowColor = '#FF00FF';
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(-3, -3, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // --- 6. Karts ---
  const karts = state && state.karts ? state.karts : [];
  // Sort karts by y position for pseudo-depth or draw order
  const sortedKarts = [...karts].sort((a, b) => a.y - b.y);

  for (const kart of sortedKarts) {
    ctx.save();
    ctx.translate(kart.x, kart.y);

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(3, 8, 20, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.rotate(kart.angle);

    // Shield bubble
    if (kart.shieldT > 0) {
      ctx.save();
      ctx.strokeStyle = 'rgba(0, 229, 238, 0.85)';
      ctx.fillStyle = 'rgba(0, 229, 238, 0.25)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Star sparkles / rainbow outline
    if (kart.starT > 0) {
      ctx.save();
      const rainbow = `hsl(${(time * 400 + kart.i * 45) % 360}, 100%, 50%)`;
      ctx.strokeStyle = rainbow;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, 32, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Spin stars circling
    if (kart.spinT > 0) {
      ctx.save();
      ctx.rotate(time * 12);
      ctx.fillStyle = '#FFD700';
      for (let s = 0; s < 3; s++) {
        const ang = (s / 3) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(Math.cos(ang)*26, Math.sin(ang)*26, 5, 0, Math.PI*2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Exhaust flame when boostT > 0
    if (kart.boostT > 0) {
      ctx.fillStyle = '#FF4500';
      ctx.beginPath();
      ctx.moveTo(-22, -6);
      ctx.lineTo(-38 - Math.random() * 12, 0);
      ctx.lineTo(-22, 6);
      ctx.fill();
      ctx.fillStyle = '#FFD700';
      ctx.beginPath();
      ctx.moveTo(-20, -3);
      ctx.lineTo(-30 - Math.random() * 8, 0);
      ctx.lineTo(-20, 3);
      ctx.fill();
    }

    // Drift smoke/sparks
    if (kart.drift !== 0) {
      ctx.fillStyle = kart.driftCharge > 0.55 ? '#00FFFF' : '#FFA500';
      ctx.beginPath();
      ctx.arc(-15, kart.drift * 16, 5 + Math.random() * 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4 Black Wheels
    ctx.fillStyle = '#111111';
    ctx.fillRect(-14, -16, 12, 7);
    ctx.fillRect(-14, 9, 12, 7);
    ctx.fillRect(4, -16, 12, 7);
    ctx.fillRect(4, 9, 12, 7);

    // Rear wing
    ctx.fillStyle = kart.racer.accent || '#FFFFFF';
    ctx.fillRect(-20, -14, 6, 28);

    // Kart Body (rounded rect in racer.color)
    const bodyColor = kart.racer.color || '#FF2222';
    roundRect(ctx, -16, -12, 32, 24, 6, bodyColor, '#000000', 2);

    // Nose cone accent
    ctx.fillStyle = kart.racer.accent || '#FFAA00';
    ctx.beginPath();
    ctx.moveTo(16, -10);
    ctx.lineTo(24, 0);
    ctx.lineTo(16, 10);
    ctx.closePath();
    ctx.fill();

    // Seat & Driver helmet
    ctx.fillStyle = '#333333';
    ctx.fillRect(-4, -8, 10, 16);

    ctx.fillStyle = kart.racer.color || '#FF2222';
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Visor stripe
    ctx.fillStyle = '#00FFFF';
    ctx.fillRect(2, -5, 5, 10);

    ctx.restore();

    // Name tag & place badge above kart
    ctx.save();
    ctx.translate(kart.x, kart.y - 32);
    
    // Player white outline ring & bouncing arrow marker
    if (kart.isPlayer) {
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, Math.PI * 2);
      ctx.stroke();

      const bounce = Math.sin(time * 10) * 6;
      ctx.fillStyle = '#00FFFF';
      ctx.beginPath();
      ctx.moveTo(0, -32 + bounce);
      ctx.lineTo(-8, -44 + bounce);
      ctx.lineTo(8, -44 + bounce);
      ctx.closePath();
      ctx.fill();
    }

    if (kart.isPlayer || kart.place === 1) {
      const label = kart.isPlayer ? "YOU" : `#1 ${kart.racer.name.split(' ')[0]}`;
      const tagBg = kart.isPlayer ? 'rgba(255, 34, 34, 0.85)' : 'rgba(0, 0, 0, 0.75)';
      
      ctx.font = "bold 12px sans-serif";
      const textW = ctx.measureText(label).width;
      roundRect(ctx, -textW/2 - 6, -26, textW + 12, 18, 4, tagBg, '#FFFFFF', 1.5);
      drawText(ctx, label, 0, -17, "bold 12px sans-serif", "#FFFFFF", "center");
    }

    // Place number badge
    roundRect(ctx, 22, -18, 20, 20, 4, 'rgba(0,0,0,0.8)', '#FFD700', 1.5);
    drawText(ctx, `#${kart.place}`, 32, -8, "bold 11px sans-serif", "#FFD700", "center");

    ctx.restore();
  }

  // --- 7. Particles ---
  if (state && state.particles) {
    for (const pt of state.particles) {
      ctx.save();
      ctx.fillStyle = pt.color || '#FFFFFF';
      ctx.globalAlpha = Math.max(0, pt.life / 1.5);
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size || 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Restore camera for screen space HUD & overlays
  ctx.restore();

  // ==========================================
  // --- 8. HUD (Screen Space) ---
  // ==========================================
  if (!isMenu) {
    const player = state && state.karts && state.karts[0] ? state.karts[0] : { lap: 1, place: 1, speed: 0, item: null, itemT: 0 };
    const maxLaps = trackDef.laps || 3;
    const lapText = `LAP ${Math.min(player.lap, maxLaps)}/${maxLaps}`;

    // Top-Left: Lap, Time, Track Name
    ctx.save();
    roundRect(ctx, 20, 20, 260, 85, 10, 'rgba(15, 23, 42, 0.85)', '#38BDF8', 2);
    drawText(ctx, lapText, 35, 45, "bold 32px sans-serif", "#38BDF8");

    const raceTime = state && state.time ? state.time : 0;
    const mins = Math.floor(raceTime / 60);
    const secs = Math.floor(raceTime % 60);
    const millis = Math.floor((raceTime % 1) * 10);
    const timeStr = `${mins}:${secs < 10 ? '0' : ''}${secs}.${millis}`;
    drawText(ctx, `${timeStr} · ${trackDef.name}`, 35, 80, "bold 13px sans-serif", "#E2E8F0");
    ctx.restore();

    // Top-Right: Position & Speed
    ctx.save();
    const posStr = `POS ${player.place || 1}/8`;
    roundRect(ctx, W - 220, 20, 200, 85, 10, 'rgba(15, 23, 42, 0.85)', '#38BDF8', 2);
    drawText(ctx, posStr, W - 120, 45, "bold 32px sans-serif", "#FACC15", "center");

    const speedKmh = Math.round(Math.abs(player.speed || 0) * 0.8);
    drawText(ctx, `SPEED: ${speedKmh} KM/H`, W - 120, 80, "bold 13px sans-serif", "#E2E8F0", "center");
    ctx.restore();

    // Top-Center: Messages & Countdown
    if (state && state.message) {
      ctx.save();
      const msgScale = state.message === 'GO!' || state.message.includes('FINAL') ? 1.4 : 1.0;
      drawText(ctx, state.message, W / 2, H / 3, `bold ${Math.round(48 * msgScale)}px sans-serif`, "#FACC15", "center");
      ctx.restore();
    }

    // Right Side: Standings Strip (8 rows)
    ctx.save();
    const stList = state && state.karts ? standings(state) : [];
    const panelW = 210;
    const panelH = 260;
    const panelX = W - panelW - 20;
    const panelY = 120;
    roundRect(ctx, panelX, panelY, panelW, panelH, 10, 'rgba(15, 23, 42, 0.85)', '#334155', 2);
    drawText(ctx, "STANDINGS", panelX + 15, panelY + 18, "bold 13px sans-serif", "#94A3B8");

    for (let i = 0; i < Math.min(8, stList.length); i++) {
      const k = stList[i];
      const rowY = panelY + 38 + i * 26;
      if (k.isPlayer) {
        roundRect(ctx, panelX + 8, rowY - 2, panelW - 16, 22, 4, 'rgba(56, 189, 248, 0.25)', null, 0);
      }
      // Color chip
      ctx.fillStyle = k.racer.color;
      ctx.fillRect(panelX + 14, rowY + 3, 12, 12);

      const namePart = k.racer.name.split(' ')[0];
      const placeLabel = `#${k.place} ${namePart}`;
      const timeOrStatus = k.finished ? (i === 0 ? "WIN" : `+${(k.finishTime - stList[0].finishTime).toFixed(1)}s`) : `Lap ${k.lap}`;
      
      drawText(ctx, placeLabel, panelX + 32, rowY + 9, "bold 12px sans-serif", k.isPlayer ? "#38BDF8" : "#F8FAFC");
      drawText(ctx, timeOrStatus, panelX + panelW - 14, rowY + 9, "bold 11px sans-serif", "#94A3B8", "right");
    }
    ctx.restore();

    // Bottom-Left: Item Slot
    ctx.save();
    roundRect(ctx, 20, H - 120, 110, 100, 12, 'rgba(15, 23, 42, 0.85)', '#38BDF8', 2);
    drawText(ctx, "ITEM [SPACE]", 75, H - 102, "bold 11px sans-serif", "#94A3B8", "center");

    const heldItem = player.item;
    if (heldItem) {
      const itemDef = ITEMS.find(it => it.id === heldItem) || { icon: '🎁', name: heldItem };
      drawText(ctx, itemDef.icon || '🎁', 75, H - 62, "36px sans-serif", "#FFFFFF", "center");
      drawText(ctx, itemDef.name, 75, H - 28, "bold 11px sans-serif", "#38BDF8", "center");
    } else {
      drawText(ctx, "?", 75, H - 62, "bold 40px sans-serif", "#475569", "center");
    }
    ctx.restore();

    // Bottom-Center: Drift Charge Bar & Controls hint
    ctx.save();
    if (player.drift !== 0) {
      const barW = 200;
      const barH = 16;
      const barX = W / 2 - barW / 2;
      const barY = H - 75;
      const fillW = Math.min(barW, (player.driftCharge / 0.55) * barW);
      const isReady = player.driftCharge >= 0.55;

      roundRect(ctx, barX - 2, barY - 2, barW + 4, barH + 4, 8, 'rgba(0,0,0,0.8)', '#FFFFFF', 2);
      roundRect(ctx, barX, barY, fillW, barH, 6, isReady ? '#FFD700' : '#00FFFF', null, 0);
      drawText(ctx, isReady ? "⚡ DRIFT BOOST READY ⚡" : "DRIFT CHARGING...", W / 2, barY + 8, "bold 11px sans-serif", "#000000", "center");
    }

    drawText(ctx, "Arrows / WASD: Drive · Shift: Drift · Space: Use Item", W / 2, H - 25, "bold 12px sans-serif", "#94A3B8", "center");
    ctx.restore();

    // Bottom-Right: Minimap Panel
    ctx.save();
    const mmW = 160, mmH = 160;
    const mmX = W - mmW - 20;
    const mmY = H - mmH - 20;
    roundRect(ctx, mmX, mmY, mmW, mmH, 12, 'rgba(15, 23, 42, 0.85)', '#334155', 2);

    // Draw track minimap outline
    if (samples.length > 0) {
      ctx.save();
      // Find min/max of track for scaling
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      for (const s of samples) {
        minX = Math.min(minX, s.x); maxX = Math.max(maxX, s.x);
        minY = Math.min(minY, s.y); maxY = Math.max(maxY, s.y);
      }
      const tW = maxX - minX || 1, tH = maxY - minY || 1;
      const scale = Math.min((mmW - 30) / tW, (mmH - 30) / tH);
      const offX = mmX + mmW / 2 - (minX + maxX) / 2 * scale;
      const offY = mmY + mmH / 2 - (minY + maxY) / 2 * scale;

      ctx.translate(offX, offY);
      ctx.scale(scale, scale);

      ctx.lineWidth = track.width * 0.75;
      ctx.strokeStyle = '#475569';
      ctx.beginPath();
      ctx.moveTo(samples[0].x, samples[0].y);
      for (let i = 1; i < samples.length; i++) ctx.lineTo(samples[i].x, samples[i].y);
      ctx.closePath();
      ctx.stroke();

      // Shortcut line on minimap
      if (trackDef.shortcut) {
        const sc = trackDef.shortcut;
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 15;
        ctx.beginPath();
        ctx.moveTo(sc.from[0], sc.from[1]);
        ctx.lineTo(sc.to[0], sc.to[1]);
        ctx.stroke();
      }

      // Karts on minimap
      for (const k of (state && state.karts ? state.karts : [])) {
        ctx.fillStyle = k.racer.color;
        ctx.beginPath();
        ctx.arc(k.x, k.y, k.isPlayer ? 10 : 7, 0, Math.PI * 2);
        ctx.fill();
        if (k.isPlayer) {
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 3;
          ctx.stroke();
        }
      }

      ctx.restore();
    }
    ctx.restore();
  }

  // ==========================================
  // --- 9. Menu Screen Overlay ---
  // ==========================================
  if (isMenu) {
    ctx.save();

    // Title at top
    drawText(ctx, "COMET COVE KART CUP", W / 2, 45, "bold 46px sans-serif", "#FACC15", "center");
    drawText(ctx, "High-Speed Interstellar Racing Championship", W / 2, 82, "bold 14px sans-serif", "#38BDF8", "center");

    // Three Track Cards (one compact row under title: name + laps only, selected highlighted)
    const cardW = 260, cardH = 46;
    const cardGap = 16;
    const totalCardW = TRACKS.length * cardW + (TRACKS.length - 1) * cardGap;
    const startX = W / 2 - totalCardW / 2;
    const trackCardY = 105;
    const selectedTrack = ui.menuTrack !== undefined ? ui.menuTrack : 0;

    for (let i = 0; i < TRACKS.length; i++) {
      const t = TRACKS[i];
      const cx = startX + i * (cardW + cardGap);
      const isSel = i === selectedTrack;

      roundRect(ctx, cx, trackCardY, cardW, cardH, 8, isSel ? 'rgba(30, 41, 59, 0.72)' : 'rgba(15, 23, 42, 0.72)', isSel ? '#FACC15' : '#475569', isSel ? 2.5 : 1);
      
      const trackLabel = `${i + 1}. ${t.name} (${t.laps} Laps)`;
      drawText(ctx, trackLabel, cx + cardW / 2, trackCardY + cardH / 2, "bold 13px sans-serif", isSel ? "#FFFFFF" : "#CBD5E1", "center");
    }

    // Item Legend (one compact row under track cards)
    const legendY = trackCardY + cardH + 12;
    const legendW = totalCardW;
    const legendH = 36;
    const legendX = W / 2 - legendW / 2;

    roundRect(ctx, legendX, legendY, legendW, legendH, 8, 'rgba(15, 23, 42, 0.72)', '#334155', 1);

    const itemCellW = legendW / ITEMS.length;
    for (let i = 0; i < ITEMS.length; i++) {
      const it = ITEMS[i];
      const ix = legendX + i * itemCellW + itemCellW / 2;
      drawText(ctx, `${it.icon} ${it.name}`, ix, legendY + legendH / 2, "bold 11px sans-serif", "#FFFFFF", "center");
    }

    // "PRESS ENTER TO RACE" near bottom over track with dark outline, controls line under it small
    drawText(ctx, "PRESS ENTER TO RACE", W / 2, H - 55, "bold 26px sans-serif", "#38BDF8", "center");
    drawText(ctx, "Arrows / WASD: Drive · SHIFT: Drift · SPACE: Use Item", W / 2, H - 22, "bold 11px sans-serif", "#94A3B8", "center");

    ctx.restore();
  }

  // ==========================================
  // --- 10. Results Overlay ---
  // ==========================================
  if (isResults) {
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(0, 0, W, H);

    const panelW = 650, panelH = 550;
    const panelX = W / 2 - panelW / 2;
    const panelY = H / 2 - panelH / 2;

    roundRect(ctx, panelX, panelY, panelW, panelH, 16, 'rgba(15, 23, 42, 0.95)', '#FACC15', 3);
    drawText(ctx, "🏁 RACE RESULTS 🏁", W / 2, panelY + 40, "bold 36px sans-serif", "#FACC15", "center");
    drawText(ctx, trackDef.name, W / 2, panelY + 75, "bold 16px sans-serif", "#38BDF8", "center");

    const resultsList = (state && state.results) ? state.results : (state && state.karts ? standings(state) : []);
    const topTime = resultsList[0] && resultsList[0].finishTime ? resultsList[0].finishTime : 0;

    for (let i = 0; i < Math.min(8, resultsList.length); i++) {
      const k = resultsList[i];
      const rowY = panelY + 115 + i * 42;

      if (k.isPlayer) {
        roundRect(ctx, panelX + 25, rowY, panelW - 50, 36, 8, 'rgba(56, 189, 248, 0.25)', '#38BDF8', 1.5);
      } else {
        roundRect(ctx, panelX + 25, rowY, panelW - 50, 36, 8, 'rgba(30, 41, 59, 0.8)', '#334155', 1);
      }

      // Place / Trophy for 1st
      const placeStr = i === 0 ? "🏆 1" : `#${i + 1}`;
      drawText(ctx, placeStr, panelX + 50, rowY + 18, "bold 16px sans-serif", i === 0 ? "#FACC15" : "#FFFFFF");

      // Color chip & Name
      ctx.fillStyle = k.racer.color;
      ctx.fillRect(panelX + 110, rowY + 11, 14, 14);
      drawText(ctx, k.racer.name, panelX + 136, rowY + 18, "bold 15px sans-serif", k.isPlayer ? "#38BDF8" : "#FFFFFF");

      // Time or gap
      const timeStr = k.finishTime ? (i === 0 ? `${k.finishTime.toFixed(2)}s` : `+${(k.finishTime - topTime).toFixed(2)}s`) : "DNF";
      drawText(ctx, timeStr, panelX + panelW - 140, rowY + 18, "bold 14px sans-serif", "#94A3B8", "right");

      // Cup points gained
      const ptsGained = CUP_POINTS[i] || 0;
      drawText(ctx, `+${ptsGained} pts`, panelX + panelW - 50, rowY + 18, "bold 14px sans-serif", "#FACC15", "right");
    }

    const footerText = (ui && ui.footer) ? ui.footer : "PRESS ENTER TO CONTINUE";
    drawText(ctx, footerText, W / 2, panelY + panelH - 35, "bold 18px sans-serif", "#00FFFF", "center");

    ctx.restore();
  }
}
