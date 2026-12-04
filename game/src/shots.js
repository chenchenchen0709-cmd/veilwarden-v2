// Deterministic staged states for VEILWARDEN's screenshots: the same
// ?shot=N always shows the same moment, rendered by the game's own code.
// 1 = title, 2 = mid-exploration scanning Verdant, 3 = hot scan of Cinder
// with hull worn and fuel low, 4 = mission complete, docked at Haven.
import { addLog, showMessage } from './sim.js';

function survey(sim, name) {
  const planet = sim.world.planets.find((p) => p.name === name);
  if (planet && !planet.surveyed) {
    planet.surveyed = true;
    planet.scanProgress = 0;
    sim.surveyedCount += 1;
  }
}

function takeCores(sim, count) {
  let taken = 0;
  for (const core of sim.world.cores) {
    if (taken >= count) break;
    if (!core.taken) {
      core.taken = true;
      taken += 1;
    }
  }
  sim.coresFound = taken;
}

function takeSalvage(sim, count) {
  let taken = 0;
  for (const pod of sim.world.salvage) {
    if (taken >= count) break;
    if (!pod.taken) {
      pod.taken = true;
      taken += 1;
    }
  }
}

export function applyShot(sim, shot) {
  sim.phase = 'playing';
  sim.time = 0;
  if (shot === 1) {
    sim.phase = 'title';
    sim.ship.x = sim.world.station.x + 130;
    sim.ship.y = sim.world.station.y + 60;
    return;
  }
  if (shot === 2) {
    survey(sim, 'Thalassa');
    survey(sim, 'Cinder');
    survey(sim, 'Verdant');
    sim.world.planets.find((p) => p.name === 'Verdant').surveyed = false;
    sim.surveyedCount = 2;
    const verdant = sim.world.planets.find((p) => p.name === 'Verdant');
    verdant.scanProgress = 0.62;
    sim.ship.x = verdant.x + verdant.ring - 30;
    sim.ship.y = verdant.y + 20;
    sim.ship.angle = -2.4;
    sim.ship.hull = 82;
    sim.ship.fuel = 64;
    sim.credits = 240;
    takeCores(sim, 2);
    takeSalvage(sim, 3);
    sim.time = 148;
    sim.scanTarget = verdant;
    addLog(sim, 'Surveyed Thalassa — Ocean world, tides like slow breathing. (+60 cr)');
    addLog(sim, 'Surveyed Cinder — Volcanic world, rivers of cooling glass. (+60 cr)');
    addLog(sim, 'Data core 2/6 recovered near Verdant (+40 cr)');
    showMessage(sim, 'Scanning Verdant… hold E', 999);
    return;
  }
  if (shot === 3) {
    survey(sim, 'Thalassa');
    survey(sim, 'Verdant');
    survey(sim, 'Glaciem');
    survey(sim, 'Aurelia');
    const cinder = sim.world.planets.find((p) => p.name === 'Cinder');
    cinder.scanProgress = 0.85;
    sim.ship.x = cinder.x + 40;
    sim.ship.y = cinder.y - cinder.ring + 46;
    sim.ship.angle = 1.9;
    sim.ship.hull = 41;
    sim.ship.fuel = 22;
    sim.credits = 410;
    takeCores(sim, 3);
    takeSalvage(sim, 6);
    sim.time = 296;
    sim.scanTarget = cinder;
    addLog(sim, 'Surveyed Aurelia — Desert world, gold dunes under two moons. (+60 cr)');
    addLog(sim, 'Hull struck by an asteroid (−9 hull)');
    addLog(sim, 'Recovered a fuel canister (+30 fuel)');
    showMessage(sim, 'Hull 41 — finish the scan, then dock!', 999);
    return;
  }
  // shot 4: mission complete
  for (const planet of sim.world.planets) survey(sim, planet.name);
  takeCores(sim, 6);
  takeSalvage(sim, 8);
  sim.ship.x = sim.world.station.x + 30;
  sim.ship.y = sim.world.station.y + 10;
  sim.ship.hull = 88;
  sim.ship.fuel = 96;
  sim.credits = 720;
  sim.score = 1240;
  sim.time = 342;
  sim.phase = 'won';
  sim.docked = true;
  addLog(sim, 'Surveyed Umbra — Twilight world, always half in shadow. (+60 cr)');
  addLog(sim, 'Data core 6/6 recovered near Umbra (+40 cr)');
  addLog(sim, 'Docked at Haven Station — refuelling and repairs underway.');
  addLog(sim, 'Mission complete! Final score 1240.');
}
