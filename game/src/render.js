// All drawing for VEILWARDEN: the nebula, Solas, the six worlds, Haven
// Station, the Kestrel, and the whole HUD — mission log, resource bars,
// minimap and screens. Canvas 2D only, everything drawn in code.
import { WORLD_WIDTH, WORLD_HEIGHT } from './world.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const camera = { x: 0, y: 0 };

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  function worldToScreen(x, y) {
    return { x: x - camera.x, y: y - camera.y };
  }

  function drawNebula(time) {
    const g = ctx.createRadialGradient(
      canvas.width * 0.7, canvas.height * 0.3, 60,
      canvas.width * 0.7, canvas.height * 0.3, canvas.width * 0.8,
    );
    g.addColorStop(0, 'rgba(88, 60, 160, 0.28)');
    g.addColorStop(0.5, 'rgba(30, 60, 120, 0.16)');
    g.addColorStop(1, 'rgba(4, 6, 18, 0)');
    ctx.fillStyle = '#04060f';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const g2 = ctx.createRadialGradient(
      canvas.width * 0.15, canvas.height * 0.8, 40,
      canvas.width * 0.15, canvas.height * 0.8, canvas.width * 0.5,
    );
    g2.addColorStop(0, 'rgba(160, 60, 90, 0.16)');
    g2.addColorStop(1, 'rgba(4, 6, 18, 0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    void time;
  }

  function drawStars(world, time) {
    for (const s of world.stars) {
      const p = worldToScreen(s.x, s.y);
      if (p.x < -4 || p.x > canvas.width + 4 || p.y < -4 || p.y > canvas.height + 4) continue;
      const tw = 0.5 + 0.5 * Math.sin(time * 1.4 + s.twinkle);
      ctx.globalAlpha = 0.35 + 0.65 * tw;
      ctx.fillStyle = '#dfe8ff';
      ctx.fillRect(p.x, p.y, s.size, s.size);
    }
    ctx.globalAlpha = 1;
  }

  function drawSolas(world, time) {
    const p = worldToScreen(world.star.x, world.star.y);
    const pulse = 1 + 0.04 * Math.sin(time * 2);
    const glow = ctx.createRadialGradient(p.x, p.y, 10, p.x, p.y, world.star.flareRadius * pulse);
    glow.addColorStop(0, 'rgba(255, 214, 120, 0.9)');
    glow.addColorStop(0.35, 'rgba(255, 140, 60, 0.28)');
    glow.addColorStop(1, 'rgba(255, 120, 40, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(p.x, p.y, world.star.flareRadius * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd678';
    ctx.beginPath();
    ctx.arc(p.x, p.y, world.star.radius * 0.62 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 240, 190, 0.9)';
    ctx.beginPath();
    ctx.arc(p.x - 18, p.y - 14, world.star.radius * 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffb347';
    ctx.font = '600 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SOLAS — flare zone burns hull', p.x, p.y + world.star.flareRadius + 18);
  }

  function drawPlanets(world, time) {
    for (const planet of world.planets) {
      const p = worldToScreen(planet.x, planet.y);
      if (p.x < -260 || p.x > canvas.width + 260 || p.y < -260 || p.y > canvas.height + 260) continue;
      // scan ring
      ctx.strokeStyle = planet.surveyed ? 'rgba(120, 220, 140, 0.55)' : 'rgba(140, 190, 255, 0.4)';
      ctx.setLineDash([8, 8]);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(p.x, p.y, planet.ring, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      // planet body with a shaded crescent
      const body = ctx.createRadialGradient(p.x - planet.radius * 0.35, p.y - planet.radius * 0.35, 6, p.x, p.y, planet.radius);
      body.addColorStop(0, planet.color);
      body.addColorStop(1, '#0a0d1a');
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.arc(p.x, p.y, planet.radius, 0, Math.PI * 2);
      ctx.fill();
      // surface bands
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(p.x, p.y, planet.radius * 0.62, 0.4, 2.2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(p.x, p.y, planet.radius * 0.3, 2.6, 4.4);
      ctx.stroke();
      // moons
      for (let m = 0; m < planet.moons; m++) {
        const a = time * 0.25 + m * 2.4 + planet.seed;
        ctx.fillStyle = '#c8ccd8';
        ctx.beginPath();
        ctx.arc(p.x + Math.cos(a) * (planet.radius + 26), p.y + Math.sin(a) * (planet.radius + 26), 5, 0, Math.PI * 2);
        ctx.fill();
      }
      // scan progress arc
      if (planet.scanProgress > 0 && !planet.surveyed) {
        ctx.strokeStyle = '#7ee2a0';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(p.x, p.y, planet.radius + 12, -Math.PI / 2, -Math.PI / 2 + planet.scanProgress * Math.PI * 2);
        ctx.stroke();
      }
      // label
      ctx.fillStyle = planet.surveyed ? '#8fe3a8' : '#e8eefc';
      ctx.font = '700 15px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(planet.surveyed ? `✓ ${planet.name}` : planet.name, p.x, p.y - planet.radius - 18);
      if (!planet.surveyed) {
        ctx.fillStyle = '#9fb4d8';
        ctx.font = '12px system-ui, sans-serif';
        ctx.fillText('fly inside the ring, hold E to scan', p.x, p.y + planet.radius + 22);
      }
    }
  }

  function drawStation(world) {
    const p = worldToScreen(world.station.x, world.station.y);
    ctx.strokeStyle = '#8fd8ff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(p.x, p.y, world.station.radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#16233d';
    ctx.beginPath();
    ctx.arc(p.x, p.y, world.station.radius - 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#cfe6ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(p.x - world.station.radius - 26, p.y);
    ctx.lineTo(p.x + world.station.radius + 26, p.y);
    ctx.moveTo(p.x, p.y - world.station.radius - 26);
    ctx.lineTo(p.x, p.y + world.station.radius + 26);
    ctx.stroke();
    ctx.fillStyle = '#e8f4ff';
    ctx.font = '700 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HAVEN STATION — dock to refuel & repair', p.x, p.y - world.station.radius - 16);
  }

  function drawAsteroids(world, time) {
    for (const rock of world.asteroids) {
      const p = worldToScreen(rock.x, rock.y);
      if (p.x < -60 || p.x > canvas.width + 60 || p.y < -60 || p.y > canvas.height + 60) continue;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(rock.angle + time * rock.spin * 0.2);
      ctx.fillStyle = '#6d5b4a';
      ctx.beginPath();
      const n = 7;
      for (let i = 0; i <= n; i++) {
        const a = (i / n) * Math.PI * 2;
        const r = rock.radius * (0.78 + 0.22 * Math.sin(rock.seed + i * 2.7));
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.beginPath();
      ctx.arc(-rock.radius * 0.25, -rock.radius * 0.2, rock.radius * 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawPickups(world) {
    for (const pod of world.salvage) {
      if (pod.taken) continue;
      const p = worldToScreen(pod.x, pod.y);
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(p.x - 7, p.y - 7, 14, 14);
      ctx.strokeStyle = '#8a6d1f';
      ctx.lineWidth = 2;
      ctx.strokeRect(p.x - 7, p.y - 7, 14, 14);
    }
    for (const can of world.fuel) {
      if (can.taken) continue;
      const p = worldToScreen(can.x, can.y);
      ctx.fillStyle = '#4dd0e1';
      ctx.beginPath();
      ctx.arc(p.x, p.y, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#083038';
      ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('F', p.x, p.y + 4);
    }
    for (const core of world.cores) {
      if (core.taken) continue;
      const p = worldToScreen(core.x, core.y);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = '#ff7ad9';
      ctx.fillRect(-8, -8, 16, 16);
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(-8, -8, 16, 16);
      ctx.restore();
      ctx.fillStyle = '#ffb3e6';
      ctx.font = '11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('DATA CORE', p.x, p.y + 26);
    }
  }

  function drawShip(sim, time) {
    const ship = sim.ship;
    const p = worldToScreen(ship.x, ship.y);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(ship.angle + Math.PI / 2);
    // engine flame
    const thrusting = Math.hypot(ship.vx, ship.vy) > 30;
    if (thrusting && sim.phase === 'playing') {
      const flick = 14 + 8 * Math.sin(time * 34);
      ctx.fillStyle = 'rgba(255, 170, 60, 0.9)';
      ctx.beginPath();
      ctx.moveTo(-6, 12);
      ctx.lineTo(0, 12 + flick);
      ctx.lineTo(6, 12);
      ctx.closePath();
      ctx.fill();
    }
    // hull: a dart the player can read at a glance
    ctx.fillStyle = '#dfe8ff';
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(11, 12);
    ctx.lineTo(0, 6);
    ctx.lineTo(-11, 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3a6fd6';
    ctx.beginPath();
    ctx.arc(0, -4, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // waypoint marker
    if (sim.phase === 'playing') {
      ctx.strokeStyle = 'rgba(140, 200, 255, 0.8)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 26, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  function drawBar(x, y, w, label, value, color) {
    ctx.fillStyle = 'rgba(8, 14, 30, 0.72)';
    ctx.fillRect(x, y, w, 44);
    ctx.fillStyle = '#cfe0ff';
    ctx.font = '700 12px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(label, x + 10, y + 16);
    ctx.fillText(`${Math.round(value)}`, x + w - 34, y + 16);
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.fillRect(x + 10, y + 24, w - 20, 8);
    ctx.fillStyle = color;
    ctx.fillRect(x + 10, y + 24, (w - 20) * Math.max(0, Math.min(1, value / 100)), 8);
  }

  function drawHud(sim) {
    const ship = sim.ship;
    drawBar(16, 16, 210, 'HULL', ship.hull, ship.hull > 35 ? '#5ecf7a' : '#e2583e');
    drawBar(16, 68, 210, 'FUEL', ship.fuel, ship.fuel > 25 ? '#4dd0e1' : '#e8a13c');
    ctx.fillStyle = 'rgba(8, 14, 30, 0.72)';
    ctx.fillRect(16, 120, 210, 30);
    ctx.fillStyle = '#ffd166';
    ctx.font = '700 14px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`SALVAGE  ${sim.credits} cr`, 26, 140);
    ctx.fillStyle = 'rgba(8, 14, 30, 0.72)';
    ctx.fillRect(16, 156, 210, 52);
    ctx.fillStyle = '#e8eefc';
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText(`Surveyed  ${sim.surveyedCount} / 6 worlds`, 26, 176);
    ctx.fillText(`Data cores  ${sim.coresFound} / 6`, 26, 196);
    ctx.fillStyle = '#9fb4d8';
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText('WASD thrust · click autopilot · hold E to scan · P pause · M mute', 16, canvas.height - 16);
    if (sim.message && sim.time < sim.messageUntil) {
      ctx.fillStyle = 'rgba(8, 14, 30, 0.8)';
      const w = ctx.measureText(sim.message).width + 32;
      ctx.fillRect((canvas.width - w) / 2, 20, w, 34);
      ctx.fillStyle = '#ffe9a8';
      ctx.font = '700 14px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(sim.message, canvas.width / 2, 42);
    }
  }

  function drawLog(sim) {
    const x = 16;
    const y = canvas.height - 150;
    ctx.fillStyle = 'rgba(8, 14, 30, 0.66)';
    ctx.fillRect(x, y, 520, 118);
    ctx.fillStyle = '#8fd8ff';
    ctx.font = '700 12px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('MISSION LOG', x + 12, y + 18);
    ctx.fillStyle = '#d7e2f5';
    ctx.font = '12px system-ui, sans-serif';
    sim.log.slice(-5).forEach((entry, i) => {
      ctx.fillText(entry.text.slice(0, 74), x + 12, y + 40 + i * 16);
    });
  }

  function drawMinimap(sim) {
    const w = 190;
    const h = 128;
    const x = canvas.width - w - 16;
    const y = 16;
    const sx = w / WORLD_WIDTH;
    const sy = h / WORLD_HEIGHT;
    ctx.fillStyle = 'rgba(8, 14, 30, 0.72)';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(160, 190, 255, 0.35)';
    ctx.strokeRect(x, y, w, h);
    ctx.fillStyle = '#ffd678';
    ctx.beginPath();
    ctx.arc(x + sim.world.star.x * sx, y + sim.world.star.y * sy, 4, 0, Math.PI * 2);
    ctx.fill();
    for (const planet of sim.world.planets) {
      ctx.fillStyle = planet.surveyed ? '#8fe3a8' : planet.color;
      ctx.beginPath();
      ctx.arc(x + planet.x * sx, y + planet.y * sy, planet.surveyed ? 4 : 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#8fd8ff';
    ctx.beginPath();
    ctx.arc(x + sim.world.station.x * sx, y + sim.world.station.y * sy, 5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(x + sim.ship.x * sx, y + sim.ship.y * sy, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#9fb4d8';
    ctx.font = '11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('VEIL NEBULA', x, y + h + 14);
  }

  function drawTitle(sim) {
    ctx.fillStyle = 'rgba(3, 5, 14, 0.72)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#e8eefc';
    ctx.font = '800 64px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('VEILWARDEN', canvas.width / 2, canvas.height / 2 - 90);
    ctx.fillStyle = '#8fd8ff';
    ctx.font = '600 22px system-ui, sans-serif';
    ctx.fillText('Chart the Unmapped — survey six worlds of the Veil Nebula', canvas.width / 2, canvas.height / 2 - 52);
    ctx.fillStyle = '#d7e2f5';
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillText('Pilot the Kestrel. Scan all six worlds, recover six data cores, then dock home at Haven Station.', canvas.width / 2, canvas.height / 2 - 8);
    ctx.fillText('WASD / arrows thrust · click to set autopilot · hold E inside a ring to scan · asteroids hurt, Solas burns', canvas.width / 2, canvas.height / 2 + 22);
    ctx.fillStyle = '#ffd166';
    ctx.font = '700 20px system-ui, sans-serif';
    ctx.fillText('Press ENTER or click to launch', canvas.width / 2, canvas.height / 2 + 72);
    ctx.fillStyle = '#9fb4d8';
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText('Fuel is finite — dock at Haven Station to refuel and repair. P pauses, R restarts, M mutes.', canvas.width / 2, canvas.height / 2 + 104);
  }

  function drawEnd(sim) {
    ctx.fillStyle = 'rgba(3, 5, 14, 0.88)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.textAlign = 'center';
    if (sim.phase === 'won') {
      ctx.fillStyle = '#8fe3a8';
      ctx.font = '800 52px system-ui, sans-serif';
      ctx.fillText('MISSION COMPLETE', canvas.width / 2, canvas.height / 2 - 60);
      ctx.fillStyle = '#e8eefc';
      ctx.font = '20px system-ui, sans-serif';
      ctx.fillText(`All six worlds surveyed, all six data cores home. Final score: ${sim.score}`, canvas.width / 2, canvas.height / 2 - 16);
      ctx.fillText(`Salvage ${sim.credits} cr · time ${Math.round(sim.time)}s`, canvas.width / 2, canvas.height / 2 + 18);
    } else {
      ctx.fillStyle = '#e2583e';
      ctx.font = '800 52px system-ui, sans-serif';
      ctx.fillText('KESTREL LOST', canvas.width / 2, canvas.height / 2 - 60);
      ctx.fillStyle = '#e8eefc';
      ctx.font = '20px system-ui, sans-serif';
      ctx.fillText('The Veil keeps its secrets — for now.', canvas.width / 2, canvas.height / 2 - 16);
      ctx.fillText(`Surveyed ${sim.surveyedCount}/6 · cores ${sim.coresFound}/6 · salvage ${sim.credits} cr`, canvas.width / 2, canvas.height / 2 + 18);
    }
    ctx.fillStyle = '#ffd166';
    ctx.font = '700 18px system-ui, sans-serif';
    ctx.fillText('Press R to fly again', canvas.width / 2, canvas.height / 2 + 62);
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(3, 5, 14, 0.6)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#e8eefc';
    ctx.font = '800 44px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', canvas.width / 2, canvas.height / 2);
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillText('Press P to resume', canvas.width / 2, canvas.height / 2 + 34);
  }

  return {
    render(sim, time) {
      camera.x = Math.max(0, Math.min(WORLD_WIDTH - canvas.width, sim.ship.x - canvas.width / 2));
      camera.y = Math.max(0, Math.min(WORLD_HEIGHT - canvas.height, sim.ship.y - canvas.height / 2));
      drawNebula(time);
      drawStars(sim.world, time);
      drawSolas(sim.world, time);
      drawPlanets(sim.world, time);
      drawStation(sim.world);
      drawAsteroids(sim.world, time);
      drawPickups(sim.world);
      drawShip(sim, time);
      if (sim.phase === 'playing' || sim.phase === 'paused') {
        drawHud(sim);
        drawLog(sim);
        drawMinimap(sim);
      }
      if (sim.phase === 'title') drawTitle(sim);
      if (sim.phase === 'won' || sim.phase === 'lost') drawEnd(sim);
      if (sim.phase === 'paused') drawPaused();
    },
    screenToWorld(sx, sy) {
      return { x: sx + camera.x, y: sy + camera.y };
    },
  };
}
