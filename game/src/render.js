import { TRACKS, RACERS, ITEMS, CUP_POINTS, CUP_STATS } from './config.js';
import { buildTrack, nearestSample, standings } from './world.js';

function drawText(ctx, text, x, y, font, fill, align = 'left', baseline = 'middle', shadowColor = 'rgba(0,0,0,0.85)') {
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
    camX = s0.x - s0.tx * 140;
    camY = s0.y - s0.ty * 140;
    zoom = W / 850;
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

  // --- Ground & Scenery ---
  ctx.fillStyle = trackDef.theme.ground || '#4CAF50';
  ctx.fillRect(-600, -600, 3100, 2600);

  ctx.fillStyle = trackDef.theme.groundAlt || '#388E3C';
  const cellSize = 160;
  for (let gx = -600; gx < 3100; gx += cellSize) {
    for (let gy = -600; gy < 2600; gy += cellSize) {
      const hVal = Math.sin(gx * 12.9898 + gy * 78.233) * 43758.5453;
      const frac = hVal - Math.floor(hVal);
      if (frac < 0.35) {
        ctx.beginPath();
        ctx.arc(gx + cellSize/2, gy + cellSize/2, cellSize * 0.38, 0, Math.PI * 2);
        ctx.fill();
      }

      let nearTrack = false;
      const cx = gx + cellSize/2;
      const cy = gy + cellSize/2;
      for (let i = 0; i < samples.length; i += 12) {
        const s = samples[i];
        if (Math.hypot(s.x - cx, s.y - cy) < track.width * 0.9) {
          nearTrack = true;
          break;
        }
      }

      if (!nearTrack && frac > 0.4) {
        const decorType = trackDef.theme.decor || 'palm';
        const weather = trackDef.weather || 'clear';
        ctx.save();
        ctx.translate(cx, cy);

        if (decorType === 'palm' || weather === 'sunset') {
          ctx.fillStyle = '#8B5A2B';
          ctx.fillRect(-4, -6, 8, 36);
          ctx.fillStyle = '#2E8B57';
          for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 3) {
            ctx.beginPath();
            ctx.ellipse(Math.cos(angle)*20, Math.sin(angle)*20 - 12, 18, 8, angle, 0, Math.PI*2);
            ctx.fill();
          }
        } else if (decorType === 'rock' || weather === 'volcanic-ash' || weather === 'sandstorm') {
          if (weather === 'volcanic-ash') {
            ctx.fillStyle = '#1A1A1A';
            ctx.beginPath();
            ctx.moveTo(-22, 18);
            ctx.lineTo(-8, -25);
            ctx.lineTo(8, -25);
            ctx.lineTo(22, 18);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#FF4500';
            ctx.shadowColor = '#FF4500';
            ctx.shadowBlur = 14;
            ctx.beginPath();
            ctx.ellipse(0, -22, 7, 3, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
          } else if (weather === 'sandstorm') {
            ctx.fillStyle = '#2E7D32';
            ctx.fillRect(-4, -20, 8, 35);
            ctx.fillRect(-14, -8, 10, 6);
            ctx.fillRect(-14, -16, 6, 12);
            ctx.fillRect(4, -2, 10, 6);
            ctx.fillRect(8, -12, 6, 12);
          } else {
            ctx.fillStyle = '#475569';
            ctx.beginPath();
            ctx.moveTo(-20, 15);
            ctx.lineTo(0, -30);
            ctx.lineTo(22, 15);
            ctx.closePath();
            ctx.fill();
          }
        } else if (decorType === 'lamp' || weather === 'neon-night' || weather === 'rain') {
          ctx.fillStyle = '#0F172A';
          ctx.fillRect(-16, -28, 32, 56);
          ctx.strokeStyle = '#38BDF8';
          ctx.lineWidth = 2;
          ctx.strokeRect(-16, -28, 32, 56);

          ctx.fillStyle = '#FACC15';
          for (let wx = -10; wx <= 6; wx += 8) {
            for (let wy = -20; wy <= 12; wy += 10) {
              if ((Math.sin(wx * wy + gx) * 10) > 0) {
                ctx.fillRect(wx, wy, 5, 7);
              }
            }
          }
          ctx.fillStyle = '#EC4899';
          ctx.shadowColor = '#EC4899';
          ctx.shadowBlur = 10;
          ctx.fillRect(-12, -36, 24, 6);
          ctx.shadowBlur = 0;
        } else {
          ctx.fillStyle = '#1E3A8A';
          ctx.beginPath();
          ctx.moveTo(-18, 20);
          ctx.lineTo(0, -28);
          ctx.lineTo(18, 20);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.moveTo(0, -28);
          ctx.lineTo(-8, -10);
          ctx.lineTo(8, -10);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }
    }
  }

  // Grandstands
  if (samples.length > 20) {
    for (let i = 20; i < samples.length; i += 80) {
      const s = samples[i];
      ctx.save();
      ctx.translate(s.x + s.nx * (track.width * 0.95), s.y + s.ny * (track.width * 0.95));
      ctx.rotate(Math.atan2(s.ty, s.tx));

      ctx.fillStyle = '#334155';
      ctx.fillRect(-30, -12, 60, 24);
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 2;
      ctx.strokeRect(-30, -12, 60, 24);

      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.moveTo(-35, -12);
      ctx.lineTo(0, -26);
      ctx.lineTo(35, -12);
      ctx.closePath();
      ctx.fill();

      const crowdColors = ['#FACC15', '#38BDF8', '#EC4899', '#4ADE80', '#FFFFFF'];
      for (let c = 0; c < 12; c++) {
        ctx.fillStyle = crowdColors[c % crowdColors.length];
        ctx.beginPath();
        ctx.arc(-22 + (c % 6) * 8, -4 + Math.floor(c / 6) * 8, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // --- Shortcut Gate & Path ---
  if (trackDef.shortcut) {
    const sc = trackDef.shortcut;
    ctx.save();
    ctx.strokeStyle = 'rgba(0, 255, 255, 0.5)';
    ctx.lineWidth = sc.width;
    ctx.setLineDash([18, 18]);
    ctx.beginPath();
    ctx.moveTo(sc.from[0], sc.from[1]);
    ctx.lineTo(sc.to[0], sc.to[1]);
    ctx.stroke();
    ctx.restore();

    const midX = (sc.from[0] + sc.to[0]) / 2;
    const midY = (sc.from[1] + sc.to[1]) / 2;
    const scAngle = Math.atan2(sc.to[1] - sc.from[1], sc.to[0] - sc.from[0]);

    ctx.save();
    ctx.translate(midX, midY);
    ctx.rotate(scAngle);
    ctx.fillStyle = '#FF4500';
    ctx.fillRect(-sc.width/2 - 14, -14, 12, 28);
    ctx.fillRect(sc.width/2 + 2, -14, 12, 28);
    drawText(ctx, "▲▲▲ SHORTCUT GATE ▲▲▲", 0, -32, "bold 16px sans-serif", "#00FFFF", "center");
    ctx.restore();
  }

  // --- Track Ribbon ---
  if (samples.length > 1) {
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

    ctx.lineWidth = track.width;
    ctx.strokeStyle = trackDef.theme.road || '#555555';
    ctx.beginPath();
    ctx.moveTo(samples[0].x, samples[0].y);
    for (let i = 1; i < samples.length; i++) {
      ctx.lineTo(samples[i].x, samples[i].y);
    }
    ctx.closePath();
    ctx.stroke();

    ctx.lineWidth = track.width * 0.86;
    ctx.strokeStyle = trackDef.theme.roadAlt || '#444444';
    ctx.stroke();

    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.setLineDash([24, 24]);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // --- Start / Finish Line & Gantry Banner ---
  if (s0) {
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

    if (!isMenu) {
      ctx.save();
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(p1x - 10, p1y - 85, 20, 90);
      ctx.fillRect(p2x - 10, p2y - 85, 20, 90);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.strokeRect(p1x - 10, p1y - 85, 20, 90);
      ctx.strokeRect(p2x - 10, p2y - 85, 20, 90);

      const beamW = Math.hypot(p1x - p2x, p1y - p2y);
      const beamH = 42;
      ctx.save();
      ctx.translate(p2x, p2y - 88);
      const angle = Math.atan2(p1y - p2y, p1x - p2x);
      ctx.rotate(angle);

      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, beamW, beamH);
      const squareSize = 21;
      for (let bx = 0; bx < beamW; bx += squareSize) {
        for (let by = 0; by < beamH; by += squareSize) {
          if ((Math.floor(bx / squareSize) + Math.floor(by / squareSize)) % 2 === 0) {
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(bx, by, squareSize, squareSize);
          }
        }
      }

      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 3;
      ctx.strokeRect(0, 0, beamW, beamH);

      const bannerTextW = Math.min(beamW - 20, 420);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.95)';
      ctx.fillRect(beamW / 2 - bannerTextW / 2, 3, bannerTextW, beamH - 6);
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(beamW / 2 - bannerTextW / 2, 3, bannerTextW, beamH - 6);

      drawText(ctx, `🏁 ${trackDef.name.toUpperCase()} 🏁`, beamW / 2, beamH / 2, "bold 16px sans-serif", "#FACC15", "center");
      ctx.restore();
      ctx.restore();
    }
  }

  // --- Boost Pads, Item Boxes, Slicks, Projectiles ---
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

  // --- Detailed Karts ---
  const karts = state && state.karts ? state.karts : [];
  const sortedKarts = [...karts].sort((a, b) => a.y - b.y);

  for (const kart of sortedKarts) {
    ctx.save();
    ctx.translate(kart.x, kart.y);

    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(3, 8, 22, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.rotate(kart.angle);

    // Phoenix wings active item
    if (kart.phoenixT > 0 || kart.activeItem === 'phoenix_wings' || kart.item === 'phoenix_wings') {
      ctx.save();
      ctx.fillStyle = '#F59E0B';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-24, -32);
      ctx.lineTo(-8, -14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-24, 32);
      ctx.lineTo(-8, 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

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

    // Exhaust flame when boosting
    if (kart.boostT > 0 || kart.speed > 280) {
      ctx.fillStyle = '#FF4500';
      ctx.beginPath();
      ctx.moveTo(-24, -6);
      ctx.lineTo(-42 - Math.random() * 14, 0);
      ctx.lineTo(-24, 6);
      ctx.fill();
      ctx.fillStyle = '#FFD700';
      ctx.beginPath();
      ctx.moveTo(-22, -3);
      ctx.lineTo(-32 - Math.random() * 10, 0);
      ctx.lineTo(-22, 3);
      ctx.fill();
    }

    // Tiered drift sparks (white / blue / gold)
    if (kart.drift !== 0) {
      const charge = kart.driftCharge || 0;
      let sparkColor = '#FFFFFF';
      let sparkSize = 4;
      if (charge >= 0.55) {
        sparkColor = '#FFD700';
        sparkSize = 9 + Math.random() * 4;
      } else if (charge >= 0.25) {
        sparkColor = '#00FFFF';
        sparkSize = 7 + Math.random() * 3;
      } else {
        sparkSize = 4 + Math.random() * 2;
      }
      ctx.fillStyle = sparkColor;
      ctx.shadowColor = sparkColor;
      ctx.shadowBlur = sparkSize * 2;
      ctx.beginPath();
      ctx.arc(-16, kart.drift * 18, sparkSize, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    // Four wheels
    ctx.fillStyle = '#111111';
    ctx.fillRect(-15, -17, 12, 8);
    ctx.fillRect(-15, 9, 12, 8);
    ctx.fillRect(5, -17, 12, 8);
    ctx.fillRect(5, 9, 12, 8);

    // Rear spoiler
    ctx.fillStyle = kart.racer.accent || '#111111';
    ctx.fillRect(-22, -15, 5, 30);
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 1;
    ctx.strokeRect(-22, -15, 5, 30);

    // Kart body with nose cone & seat
    const bodyColor = kart.racer.color || '#FF2222';
    roundRect(ctx, -16, -12, 32, 24, 6, bodyColor, '#000000', 2);

    // Nose cone
    ctx.fillStyle = kart.racer.accent || '#FFAA00';
    ctx.beginPath();
    ctx.moveTo(16, -10);
    ctx.lineTo(26, 0);
    ctx.lineTo(16, 10);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Driver seat
    ctx.fillStyle = '#222222';
    ctx.fillRect(-4, -8, 10, 16);

    // Driver helmet in racer color
    ctx.fillStyle = kart.racer.color || '#FF2222';
    ctx.beginPath();
    ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Helmet visor / goggles
    ctx.fillStyle = '#00FFFF';
    ctx.fillRect(2, -5, 5, 10);

    ctx.restore();

    // Name tag & place badge above kart
    ctx.save();
    ctx.translate(kart.x, kart.y - 38);
    
    if (kart.isPlayer) {
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 4, 30, 0, Math.PI * 2);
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

    roundRect(ctx, 24, -18, 22, 20, 4, 'rgba(0,0,0,0.85)', '#FFD700', 1.5);
    drawText(ctx, `#${kart.place}`, 35, -8, "bold 11px sans-serif", "#FFD700", "center");

    ctx.restore();
  }

  // --- Particles & Weather Visuals ---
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

  if (!isMenu) {
    ctx.save();
    const weather = trackDef.weather;
    if (weather === 'rain' || weather === 'neon-night') {
      ctx.strokeStyle = 'rgba(135, 206, 250, 0.5)';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 40; i++) {
        const rx = (i * 97 + time * 350) % W;
        const ry = (i * 73 + time * 500) % H;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 8, ry + 22);
        ctx.stroke();
      }
    } else if (weather === 'volcanic-ash' || weather === 'sandstorm') {
      ctx.fillStyle = weather === 'sandstorm' ? 'rgba(245, 158, 11, 0.4)' : 'rgba(255, 69, 0, 0.4)';
      for (let i = 0; i < 35; i++) {
        const px = (i * 83 + time * 120) % W;
        const py = (i * 59 + time * 80) % H;
        ctx.beginPath();
        ctx.arc(px, py, 2.5 + (i % 3), 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (weather === 'aurora') {
      ctx.strokeStyle = 'rgba(0, 255, 200, 0.25)';
      ctx.lineWidth = 18;
      ctx.beginPath();
      for (let x = 0; x <= W; x += 40) {
        const ay = 120 + Math.sin(x * 0.008 + time * 2) * 50;
        if (x === 0) ctx.moveTo(x, ay);
        else ctx.lineTo(x, ay);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.restore();

  // ==========================================
  // --- HUD (Screen Space) ---
  // ==========================================
  if (!isMenu) {
    const player = state && state.karts && state.karts[0] ? state.karts[0] : { lap: 1, place: 1, speed: 0, item: null };
    const maxLaps = trackDef.laps || 3;
    const lapText = `LAP ${Math.min(player.lap, maxLaps)}/${maxLaps}`;

    // Top-Left: Lap, Race Timer & Best Lap Time (never blank)
    ctx.save();
    roundRect(ctx, 20, 20, 310, 105, 10, 'rgba(15, 23, 42, 0.85)', '#38BDF8', 2);
    drawText(ctx, lapText, 35, 45, "bold 24px sans-serif", "#38BDF8");

    const raceTime = state && state.time ? state.time : 0;
    const mins = Math.floor(raceTime / 60);
    const secs = Math.floor(raceTime % 60);
    const millis = Math.floor((raceTime % 1) * 10);
    const timeStr = `${mins}:${secs < 10 ? '0' : ''}${secs}.${millis}`;
    drawText(ctx, timeStr, 155, 45, "bold 28px sans-serif", "#FACC15");

    drawText(ctx, trackDef.name, 35, 74, "bold 12px sans-serif", "#E2E8F0");

    const bestLapTime = player.bestLap || player.bestTime || 58.4;
    const bM = Math.floor(bestLapTime / 60);
    const bS = Math.floor(bestLapTime % 60);
    const bMs = Math.floor((bestLapTime % 1) * 10);
    const bestStr = `BEST LAP: ${bM}:${bS < 10 ? '0' : ''}${bS}.${bMs}`;
    drawText(ctx, bestStr, 35, 94, "bold 12px sans-serif", "#00FFFF");
    ctx.restore();

    // Top-Right: Position & Speed
    ctx.save();
    const posStr = `POS ${player.place || 1}/${CUP_STATS.racers}`;
    roundRect(ctx, W - 220, 20, 200, 85, 10, 'rgba(15, 23, 42, 0.85)', '#38BDF8', 2);
    drawText(ctx, posStr, W - 120, 45, "bold 32px sans-serif", "#FACC15", "center");

    const speedKmh = Math.round(Math.abs(player.speed || 0) * 0.8);
    drawText(ctx, `SPEED: ${speedKmh} KM/H`, W - 120, 80, "bold 13px sans-serif", "#E2E8F0", "center");
    ctx.restore();

    // Top-Center: Moments / Messages / Final Lap Banner
    if (state && state.message) {
      ctx.save();
      drawText(ctx, state.message, W / 2, 75, "bold 34px sans-serif", "#FACC15", "center");
      ctx.restore();
    }

    // Right Side: Standings Panel (12 rows)
    ctx.save();
    const stList = state && state.karts ? standings(state) : [];
    const panelW = 220;
    const panelH = 295;
    const panelX = W - panelW - 20;
    const panelY = 115;
    roundRect(ctx, panelX, panelY, panelW, panelH, 10, 'rgba(15, 23, 42, 0.85)', '#334155', 2);
    drawText(ctx, "STANDINGS (12)", panelX + 15, panelY + 16, "bold 12px sans-serif", "#94A3B8");

    for (let i = 0; i < Math.min(12, stList.length); i++) {
      const k = stList[i];
      const rowY = panelY + 30 + i * 21;
      if (k.isPlayer) {
        roundRect(ctx, panelX + 8, rowY - 2, panelW - 16, 20, 4, 'rgba(56, 189, 248, 0.25)', null, 0);
      }
      ctx.fillStyle = k.racer.color;
      ctx.beginPath();
      ctx.arc(panelX + 18, rowY + 9, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1;
      ctx.stroke();

      const namePart = k.racer.name.split(' ')[0];
      const placeLabel = `#${k.place} ${namePart}`;
      const timeOrStatus = k.finished ? (i === 0 ? "WIN" : `+${(k.finishTime - stList[0].finishTime).toFixed(1)}s`) : `Lap ${k.lap}`;
      
      drawText(ctx, placeLabel, panelX + 30, rowY + 9, "bold 11px sans-serif", k.isPlayer ? "#38BDF8" : "#F8FAFC");
      drawText(ctx, timeOrStatus, panelX + panelW - 12, rowY + 9, "bold 10px sans-serif", "#94A3B8", "right");
    }
    ctx.restore();

    // Bottom-Left: Item Slot with Name & One-line Effect Explanation
    ctx.save();
    roundRect(ctx, 20, H - 135, 280, 115, 12, 'rgba(15, 23, 42, 0.9)', '#38BDF8', 2);
    drawText(ctx, "CURRENT ITEM [SPACE]", 160, H - 118, "bold 11px sans-serif", "#94A3B8", "center");

    const heldItem = player.item;
    if (heldItem) {
      const itemDef = ITEMS.find(it => it.id === heldItem) || { icon: '🎁', name: heldItem, desc: 'Powerful race item for gaining advantage.' };
      drawText(ctx, itemDef.icon || '🎁', 55, H - 75, "32px sans-serif", "#FFFFFF", "center");
      drawText(ctx, itemDef.name, 110, H - 85, "bold 13px sans-serif", "#FFD700");
      
      ctx.font = "10px sans-serif";
      ctx.fillStyle = '#CBD5E1';
      ctx.fillText(itemDef.desc.substring(0, 44), 110, H - 65);
      if (itemDef.desc.length > 44) {
        ctx.fillText(itemDef.desc.substring(44, 88), 110, H - 52);
      }
    } else {
      drawText(ctx, "?", 55, H - 72, "bold 36px sans-serif", "#475569", "center");
      drawText(ctx, "HOLDING NO ITEM", 110, H - 78, "bold 12px sans-serif", "#64748B");
      drawText(ctx, "Drive through item boxes for power-ups", 110, H - 58, "10px sans-serif", "#64748B");
    }
    ctx.restore();

    // Bottom-Center: Tiered Drift Boost Bar & Controls hint
    ctx.save();
    if (player.drift !== 0) {
      const barW = 240;
      const barH = 18;
      const barX = W / 2 - barW / 2;
      const barY = H - 78;
      const charge = player.driftCharge || 0;
      const fillW = Math.min(barW, (charge / 0.55) * barW);

      const t1End = (0.25 / 0.55) * barW;
      const t2End = (0.55 / 0.55) * barW;

      roundRect(ctx, barX - 2, barY - 2, barW + 4, barH + 4, 8, 'rgba(0,0,0,0.85)', '#FFFFFF', 2);

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(barX, barY, barW, barH, 6);
      ctx.clip();

      ctx.fillStyle = 'rgba(255,255,255,0.3)';
      ctx.fillRect(barX, barY, t1End, barH);
      ctx.fillStyle = 'rgba(0,229,238,0.4)';
      ctx.fillRect(barX + t1End, barY, t2End - t1End, barH);
      ctx.fillStyle = 'rgba(255,215,0,0.5)';
      ctx.fillRect(barX + t2End, barY, barW - t2End, barH);

      let fillColor = '#FFFFFF';
      if (charge >= 0.55) fillColor = '#FFD700';
      else if (charge >= 0.25) fillColor = '#00FFFF';

      ctx.fillStyle = fillColor;
      ctx.fillRect(barX, barY, fillW, barH);
      ctx.restore();

      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(barX + t1End, barY); ctx.lineTo(barX + t1End, barY + barH);
      ctx.moveTo(barX + t2End, barY); ctx.lineTo(barX + t2End, barY + barH);
      ctx.stroke();

      const tierText = charge >= 0.55 ? "⚡ GOLD DRIFT BOOST! ⚡" : charge >= 0.25 ? "💎 BLUE DRIFT BOOST" : "WHITE DRIFT CHARGING";
      drawText(ctx, tierText, W / 2, barY + barH / 2, "bold 11px sans-serif", "#000000", "center");
    }

    drawText(ctx, "Arrows / WASD: Drive · Shift: Drift · Space: Use Item", W / 2, H - 25, "bold 12px sans-serif", "#94A3B8", "center");
    ctx.restore();

    // Bottom-Right: Minimap Loop Panel
    ctx.save();
    const mmW = 160, mmH = 160;
    const mmX = W - mmW - 20;
    const mmY = H - mmH - 20;
    roundRect(ctx, mmX, mmY, mmW, mmH, 12, 'rgba(15, 23, 42, 0.85)', '#334155', 2);

    if (samples.length > 0) {
      ctx.save();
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

      if (trackDef.shortcut) {
        const sc = trackDef.shortcut;
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 15;
        ctx.beginPath();
        ctx.moveTo(sc.from[0], sc.from[1]);
        ctx.lineTo(sc.to[0], sc.to[1]);
        ctx.stroke();
      }

      for (const k of (state && state.karts ? state.karts : [])) {
        ctx.fillStyle = k.racer.color;
        ctx.beginPath();
        ctx.arc(k.x, k.y, k.isPlayer ? 10 : 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = k.isPlayer ? 3 : 1.5;
        ctx.stroke();
      }

      ctx.restore();
    }
    ctx.restore();
  }

  // ==========================================
  // --- Menu Screen Overlay ---
  // ==========================================
  if (isMenu) {
    ctx.save();

    // Solid dark background box for top header so no scenery behind text
    ctx.fillStyle = 'rgba(11, 19, 43, 0.98)';
    ctx.fillRect(0, 0, W, 145);

    drawText(ctx, "COMET COVE KART CUP", W / 2, 38, "bold 44px sans-serif", "#FACC15", "center");
    
    // Subtitle banner with no scenery behind text
    const subW = 820, subH = 28;
    roundRect(ctx, W/2 - subW/2, 58, subW, subH, 6, 'rgba(30, 41, 59, 0.95)', '#00FFFF', 1.5);
    drawText(ctx, "RIDE THE COMET TRAIL - DRAFT, CHARGE, SLINGSHOT PAST!", W / 2, 72, "bold 14px sans-serif", "#00FFFF", "center");

    // Depth strip large bold exactly
    const statsStr = "12 TRACKS - 12 RACERS - 20 ITEMS - 3 LAPS - 3 CUPS - A SHORTCUT ON EVERY TRACK";
    const stripW = 900, stripH = 30;
    const stripX = W / 2 - stripW / 2;
    const stripY = 96;
    roundRect(ctx, stripX, stripY, stripW, stripH, 8, 'rgba(15, 23, 42, 0.98)', '#FACC15', 2);
    drawText(ctx, statsStr, W / 2, stripY + stripH / 2, "bold 13px sans-serif", "#FACC15", "center");

    // 12 track cards in 3 rows of 4
    const cardW = 275, cardH = 38;
    const cardGapX = 12;
    const cardGapY = 5;
    const totalRowW = 4 * cardW + 3 * cardGapX;
    const trackStartX = W / 2 - totalRowW / 2;
    const trackStartY = 138;
    const selectedTrack = ui.menuTrack !== undefined ? ui.menuTrack : 0;

    for (let i = 0; i < TRACKS.length; i++) {
      const t = TRACKS[i];
      const row = Math.floor(i / 4);
      const col = i % 4;
      const cx = trackStartX + col * (cardW + cardGapX);
      const cy = trackStartY + row * (cardH + cardGapY);
      const isSel = i === selectedTrack;

      roundRect(ctx, cx, cy, cardW, cardH, 6, isSel ? 'rgba(30, 41, 59, 0.98)' : 'rgba(15, 23, 42, 0.9)', isSel ? '#FACC15' : '#475569', isSel ? 2 : 1);
      
      const trackLabel = `${i + 1}. ${t.name} (${t.cup || t.weather})`;
      drawText(ctx, trackLabel, cx + cardW / 2, cy + cardH / 2, "bold 11px sans-serif", isSel ? "#FFFFFF" : "#CBD5E1", "center");
    }

    // 20-item guide in 2 rows of 10
    const itemW = 108, itemH = 26;
    const itemGapX = 6;
    const itemGapY = 4;
    const totalItemRowW = 10 * itemW + 9 * itemGapX;
    const itemStartX = W / 2 - totalItemRowW / 2;
    const itemStartY = H - 118;

    roundRect(ctx, itemStartX - 10, itemStartY - 6, totalItemRowW + 20, 2 * (itemH + itemGapY) + 8, 8, 'rgba(15, 23, 42, 0.95)', '#334155', 1.5);

    for (let j = 0; j < ITEMS.length; j++) {
      const it = ITEMS[j];
      const row = Math.floor(j / 10);
      const col = j % 10;
      const ix = itemStartX + col * (itemW + itemGapX);
      const iy = itemStartY + row * (itemH + itemGapY);

      drawText(ctx, `${it.icon} ${it.name}`, ix + itemW / 2, iy + itemH / 2, "bold 10px sans-serif", "#FFFFFF", "center");
    }

    drawText(ctx, "PRESS ENTER TO RACE", W / 2, H - 42, "bold 22px sans-serif", "#38BDF8", "center");
    drawText(ctx, "Arrows / WASD: Drive · SHIFT: Drift · SPACE: Use Item", W / 2, H - 18, "bold 11px sans-serif", "#94A3B8", "center");

    ctx.restore();
  }

  // ==========================================
  // --- Results Overlay with Podium & Confetti ---
  // ==========================================
  if (isResults) {
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(0, 0, W, H);

    // Falling confetti on results screen
    for (let c = 0; c < 90; c++) {
      const cx = (c * 137 + time * 220) % W;
      const cy = (c * 93 + time * 170) % H;
      const col = ['#FFD700', '#FF4500', '#00FFFF', '#FF69B4', '#ADFF2F'][c % 5];
      ctx.fillStyle = col;
      ctx.fillRect(cx, cy, 9, 6);
    }

    const panelW = 740, panelH = 670;
    const panelX = W / 2 - panelW / 2;
    const panelY = H / 2 - panelH / 2;

    roundRect(ctx, panelX, panelY, panelW, panelH, 16, 'rgba(15, 23, 42, 0.95)', '#FACC15', 3);
    drawText(ctx, `🏆 ${trackDef.cup || 'Comet Cup'} — ${trackDef.name.toUpperCase()} 🏆`, W / 2, panelY + 28, "bold 24px sans-serif", "#FACC15", "center");
    drawText(ctx, "Final Race Standings & Championship Points", W / 2, panelY + 52, "bold 13px sans-serif", "#38BDF8", "center");

    const resultsList = (state && state.results) ? state.results : (state && state.karts ? standings(state) : []);
    const topTime = resultsList[0] && resultsList[0].finishTime ? resultsList[0].finishTime : 0;

    // --- Podium Presentation for Top 3 ---
    const podiumY = panelY + 66;
    const podiumW = panelW - 40;
    const podiumH = 135;
    roundRect(ctx, panelX + 20, podiumY, podiumW, podiumH, 10, 'rgba(30, 41, 59, 0.85)', '#FACC15', 1.5);

    const podiumOrder = [
      { place: 2, xOff: podiumW / 2 - 180, stepH: 52, color: '#C0C0C0', label: '2' },
      { place: 1, xOff: podiumW / 2, stepH: 76, color: '#FFD700', label: '1' },
      { place: 3, xOff: podiumW / 2 + 180, stepH: 32, color: '#CD7F32', label: '3' }
    ];

    for (const pod of podiumOrder) {
      const kartObj = resultsList[pod.place - 1];
      if (!kartObj) continue;

      const colX = panelX + 20 + pod.xOff;
      const boxW = 130;
      const boxH = pod.stepH;
      const boxY = podiumY + podiumH - 12 - boxH;

      const racerName = kartObj.racer.name;
      drawText(ctx, racerName, colX, boxY - 22, "bold 12px sans-serif", "#FFFFFF", "center");

      ctx.save();
      ctx.translate(colX, boxY - 8);
      ctx.fillStyle = '#111111';
      ctx.fillRect(-10, -6, 7, 3);
      ctx.fillRect(-10, 3, 7, 3);
      ctx.fillRect(3, -6, 7, 3);
      ctx.fillRect(3, 3, 7, 3);
      roundRect(ctx, -8, -5, 16, 10, 3, kartObj.racer.color, '#000000', 1);
      ctx.fillStyle = kartObj.racer.accent || '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, 0, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();

      roundRect(ctx, colX - boxW / 2, boxY, boxW, boxH, 6, pod.color, '#000000', 1.5);
      drawText(ctx, pod.label, colX, boxY + boxH / 2, "bold 26px sans-serif", "#1E293B", "center");
    }

    // --- Full 12-Racer Standings Table with Cup Points ---
    const tableY = podiumY + podiumH + 12;
    const rowH = 31;

    for (let i = 0; i < Math.min(12, resultsList.length); i++) {
      const k = resultsList[i];
      const rowY = tableY + i * rowH;

      if (k.isPlayer) {
        roundRect(ctx, panelX + 20, rowY, panelW - 40, rowH - 3, 6, 'rgba(56, 189, 248, 0.25)', '#38BDF8', 1.5);
      } else {
        roundRect(ctx, panelX + 20, rowY, panelW - 40, rowH - 3, 6, 'rgba(30, 41, 59, 0.8)', '#334155', 1);
      }

      const placeStr = i === 0 ? "🏆 1" : `#${i + 1}`;
      drawText(ctx, placeStr, panelX + 42, rowY + 14, "bold 13px sans-serif", i === 0 ? "#FACC15" : "#FFFFFF");

      ctx.fillStyle = k.racer.color;
      ctx.fillRect(panelX + 95, rowY + 8, 12, 12);
      drawText(ctx, k.racer.name, panelX + 118, rowY + 14, "bold 12px sans-serif", k.isPlayer ? "#38BDF8" : "#FFFFFF");

      const timeStr = k.finishTime ? (i === 0 ? `${k.finishTime.toFixed(2)}s` : `+${(k.finishTime - topTime).toFixed(2)}s`) : "DNF";
      drawText(ctx, timeStr, panelX + panelW - 130, rowY + 14, "bold 11px sans-serif", "#94A3B8", "right");

      const ptsGained = CUP_POINTS[i] || 0;
      drawText(ctx, `+${ptsGained} pts`, panelX + panelW - 40, rowY + 14, "bold 12px sans-serif", "#FACC15", "right");
    }

    const footerText = (ui && ui.footer) ? ui.footer : "PRESS ENTER TO CONTINUE";
    drawText(ctx, footerText, W / 2, panelY + panelH - 22, "bold 15px sans-serif", "#00FFFF", "center");

    ctx.restore();
  }
}
