// The simulation for VEILWARDEN: thrust with real inertia, scanning,
// salvage, hazards, docking, winning and losing. Pure state + step: the
// renderer only reads it, never mutates it.
import { WORLD_WIDTH, WORLD_HEIGHT } from './world.js';

export const SCAN_TIME = 2.5;
export const SURVEY_PAY = 60;
export const SALVAGE_PAY = 25;
export const CORE_PAY = 40;
export const FUEL_CAN = 30;
export const ASTEROID_DAMAGE = 9;
export const FLARE_DAMAGE_PER_SEC = 7;
export const THRUST = 300;
export const MAX_SPEED = 330;

export function createSim(world) {
  return {
    world,
    phase: 'title',
    time: 0,
    ship: {
      x: world.station.x + 130,
      y: world.station.y + 60,
      vx: 0,
      vy: 0,
      angle: -Math.PI / 2,
      hull: 100,
      fuel: 100,
    },
    credits: 0,
    coresFound: 0,
    surveyedCount: 0,
    log: [{ time: 0, text: 'Kestrel away from Haven Station. Survey all six worlds.' }],
    message: '',
    messageUntil: 0,
    hitCooldown: 0,
    docked: false,
    scanTarget: null,
    score: 0,
  };
}

export function addLog(sim, text) {
  sim.log.push({ time: sim.time, text });
  if (sim.log.length > 8) sim.log.shift();
}

export function showMessage(sim, text, seconds = 2.5) {
  sim.message = text;
  sim.messageUntil = sim.time + seconds;
}

function distance(ax, ay, bx, by) {
  return Math.hypot(ax - bx, ay - by);
}

function nearestPlanetInRing(sim) {
  const { ship } = sim;
  for (const planet of sim.world.planets) {
    if (planet.surveyed) continue;
    if (distance(ship.x, ship.y, planet.x, planet.y) < planet.ring) return planet;
  }
  return null;
}

export function startGame(sim) {
  if (sim.phase === 'title' || sim.phase === 'won' || sim.phase === 'lost') {
    const fresh = createSim(sim.world);
    Object.assign(sim, fresh);
    sim.phase = 'playing';
    sim.log = [{ time: 0, text: 'Kestrel away from Haven Station. Survey all six worlds.' }];
  }
}

export function stepSim(sim, input, dt, audio) {
  if (sim.phase !== 'playing') return;
  sim.time += dt;
  const ship = sim.ship;
  if (sim.hitCooldown > 0) sim.hitCooldown -= dt;

  // --- thrust: keyboard, or autopilot steering toward the waypoint ---
  const tv = input.thrustVector();
  let ax = tv.x;
  let ay = tv.y;
  const waypoint = input.waypoint;
  if ((ax === 0 && ay === 0) && waypoint) {
    const dx = waypoint.x - ship.x;
    const dy = waypoint.y - ship.y;
    const d = Math.hypot(dx, dy);
    if (d < 24) {
      input.clearWaypoint();
    } else {
      ax = dx / d;
      ay = dy / d;
    }
  }
  const thrusting = (ax !== 0 || ay !== 0) && ship.fuel > 0;
  if (thrusting) {
    const len = Math.hypot(ax, ay);
    ship.vx += (ax / len) * THRUST * dt;
    ship.vy += (ay / len) * THRUST * dt;
    ship.fuel = Math.max(0, ship.fuel - 5.5 * dt);
    ship.angle = Math.atan2(ay, ax);
    if (Math.random() < dt * 6) audio.thrust();
  }
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > MAX_SPEED) {
    ship.vx = (ship.vx / speed) * MAX_SPEED;
    ship.vy = (ship.vy / speed) * MAX_SPEED;
  }
  ship.vx *= Math.pow(0.4, dt);
  ship.vy *= Math.pow(0.4, dt);
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  if (ship.x < 40) { ship.x = 40; ship.vx = Math.abs(ship.vx) * 0.5; }
  if (ship.x > WORLD_WIDTH - 40) { ship.x = WORLD_WIDTH - 40; ship.vx = -Math.abs(ship.vx) * 0.5; }
  if (ship.y < 40) { ship.y = 40; ship.vy = Math.abs(ship.vy) * 0.5; }
  if (ship.y > WORLD_HEIGHT - 40) { ship.y = WORLD_HEIGHT - 40; ship.vy = -Math.abs(ship.vy) * 0.5; }

  // --- scanning: hold E (or the mouse button) inside a planet's ring ---
  const scanning = input.isDown('e') || input.mouse.down;
  const target = nearestPlanetInRing(sim);
  sim.scanTarget = scanning ? target : null;
  if (scanning && target) {
    target.scanProgress += dt / SCAN_TIME;
    if (Math.random() < dt * 3) audio.scanTick();
    if (target.scanProgress >= 1) {
      target.surveyed = true;
      target.scanProgress = 0;
      sim.surveyedCount += 1;
      sim.credits += SURVEY_PAY;
      audio.scanDone();
      addLog(sim, `Surveyed ${target.name} — ${target.blurb} (+${SURVEY_PAY} cr)`);
      showMessage(sim, `${target.name} surveyed! +${SURVEY_PAY} salvage credits`);
    }
  } else if (target) {
    target.scanProgress = Math.max(0, target.scanProgress - dt * 0.4);
  }

  // --- pickups ---
  for (const pod of sim.world.salvage) {
    if (!pod.taken && distance(ship.x, ship.y, pod.x, pod.y) < 30) {
      pod.taken = true;
      sim.credits += SALVAGE_PAY;
      audio.pickup();
      addLog(sim, `Salvaged a wreck pod (+${SALVAGE_PAY} cr)`);
    }
  }
  for (const can of sim.world.fuel) {
    if (!can.taken && distance(ship.x, ship.y, can.x, can.y) < 30) {
      can.taken = true;
      ship.fuel = Math.min(100, ship.fuel + FUEL_CAN);
      audio.pickup();
      addLog(sim, `Recovered a fuel canister (+${FUEL_CAN} fuel)`);
    }
  }
  for (const core of sim.world.cores) {
    if (!core.taken && distance(ship.x, ship.y, core.x, core.y) < 32) {
      core.taken = true;
      sim.coresFound += 1;
      sim.credits += CORE_PAY;
      audio.core();
      addLog(sim, `Data core ${sim.coresFound}/6 recovered near ${core.planet} (+${CORE_PAY} cr)`);
      showMessage(sim, `Data core recovered! ${sim.coresFound} of 6`);
    }
  }

  // --- hazards: asteroids and the flare zone of Solas ---
  for (const rock of sim.world.asteroids) {
    if (sim.hitCooldown <= 0 && distance(ship.x, ship.y, rock.x, rock.y) < rock.radius + 14) {
      ship.hull -= ASTEROID_DAMAGE;
      sim.hitCooldown = 0.9;
      const push = Math.hypot(ship.vx, ship.vy) || 1;
      ship.vx += (ship.x - rock.x) / distance(ship.x, ship.y, rock.x, rock.y) * 140;
      ship.vy += (ship.y - rock.y) / distance(ship.x, ship.y, rock.x, rock.y) * 140;
      void push;
      audio.hit();
      addLog(sim, `Hull struck by an asteroid (−${ASTEROID_DAMAGE} hull)`);
      showMessage(sim, 'Asteroid impact! Hull damaged');
    }
  }
  const starD = distance(ship.x, ship.y, sim.world.star.x, sim.world.star.y);
  if (starD < sim.world.star.flareRadius) {
    ship.hull -= FLARE_DAMAGE_PER_SEC * dt;
    if (Math.random() < dt * 1.5) showMessage(sim, 'Warning: solar flare zone — hull burning!', 1.2);
  }

  // --- docking at Haven Station: refuel, repair, and the win check ---
  const stationD = distance(ship.x, ship.y, sim.world.station.x, sim.world.station.y);
  const wasDocked = sim.docked;
  sim.docked = stationD < 95;
  if (sim.docked) {
    ship.fuel = Math.min(100, ship.fuel + 40 * dt);
    ship.hull = Math.min(100, ship.hull + 14 * dt);
    if (!wasDocked) {
      audio.dock();
      addLog(sim, 'Docked at Haven Station — refuelling and repairs underway.');
    }
    if (sim.surveyedCount === 6 && sim.coresFound === 6) {
      const speedBonus = Math.max(0, Math.round(600 - sim.time * 1.5));
      sim.score = sim.credits + 300 + speedBonus;
      sim.phase = 'won';
      audio.win();
      addLog(sim, `Mission complete! Final score ${sim.score}.`);
    }
  }

  if (ship.hull <= 0) {
    ship.hull = 0;
    sim.phase = 'lost';
    audio.lose();
    addLog(sim, 'Kestrel lost. The Veil keeps its secrets — press R to fly again.');
  }
  if (ship.fuel <= 0 && sim.messageUntil < sim.time) {
    showMessage(sim, 'Fuel empty — drift to Haven Station or a fuel canister', 2);
  }
}

export function missionProgress(sim) {
  return { surveyed: sim.surveyedCount, cores: sim.coresFound, credits: sim.credits };
}
