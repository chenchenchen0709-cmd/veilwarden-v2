// Bootstrap + game loop for VEILWARDEN. Wires input, audio, simulation
// and rendering together, and applies ?shot=N staging for screenshots.
import { buildWorld } from './world.js';
import { createSim, startGame, stepSim } from './sim.js';
import { createRenderer } from './render.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = buildWorld();
const sim = createSim(world);
const input = createInput(canvas);
const audio = createAudio();
const renderer = createRenderer(canvas);

const params = new URLSearchParams(window.location.search);
const shot = Number(params.get('shot') || 0);
if (shot >= 1 && shot <= 4) applyShot(sim, shot);

let last = performance.now();
let lastPhase = sim.phase;

function setStatus() {
  if (!status) return;
  if (sim.phase === 'title') status.textContent = 'VEILWARDEN title screen. Press Enter to launch.';
  else if (sim.phase === 'playing') status.textContent = `Playing: ${sim.surveyedCount} of 6 worlds surveyed, ${sim.coresFound} of 6 data cores, ${sim.credits} salvage credits.`;
  else if (sim.phase === 'won') status.textContent = `Mission complete. Final score ${sim.score}.`;
  else if (sim.phase === 'lost') status.textContent = 'Kestrel lost. Press R to fly again.';
  else if (sim.phase === 'paused') status.textContent = 'Paused.';
}

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;

  if (input.pressed('enter') && sim.phase === 'title') {
    audio.unlock();
    startGame(sim);
  }
  if (input.pressed('p') && (sim.phase === 'playing' || sim.phase === 'paused')) {
    sim.phase = sim.phase === 'playing' ? 'paused' : 'playing';
  }
  if (input.pressed('r') && sim.phase !== 'title') {
    startGame(sim);
  }
  if (input.pressed('m')) audio.toggleMute();

  const click = input.takeClick();
  if (click) {
    audio.unlock();
    if (sim.phase === 'title') {
      startGame(sim);
    } else if (sim.phase === 'playing') {
      input.setWaypoint(renderer.screenToWorld(click.x, click.y));
    }
  }

  stepSim(sim, input, dt, audio);
  renderer.render(sim, now / 1000);
  if (sim.phase !== lastPhase) {
    lastPhase = sim.phase;
    setStatus();
  }
  requestAnimationFrame(frame);
}

setStatus();
requestAnimationFrame(frame);
