// The Veil Nebula, laid out once from a fixed seed: six survey worlds,
// Haven Station, the star Solas, asteroid belts, salvage pods, fuel
// canisters and six hidden data cores. Nothing here is random per load.
import { makeRng, range, rangeInt } from './rng.js';

export const WORLD_WIDTH = 4200;
export const WORLD_HEIGHT = 3000;

export const PLANETS = [
  { name: 'Thalassa', color: '#3fa7d6', radius: 74, ring: 150, blurb: 'Ocean world, tides like slow breathing.' },
  { name: 'Cinder', color: '#e2583e', radius: 62, ring: 138, blurb: 'Volcanic world, rivers of cooling glass.' },
  { name: 'Verdant', color: '#57b25e', radius: 80, ring: 158, blurb: 'Jungle world, canopy down to the sea.' },
  { name: 'Glaciem', color: '#a8d8e8', radius: 68, ring: 144, blurb: 'Ice world, auroras frozen mid-sky.' },
  { name: 'Aurelia', color: '#e8b64c', radius: 58, ring: 132, blurb: 'Desert world, gold dunes under two moons.' },
  { name: 'Umbra', color: '#8a6fd6', radius: 70, ring: 148, blurb: 'Twilight world, always half in shadow.' },
];

export function buildWorld() {
  const rng = makeRng(20261204);
  const planets = PLANETS.map((def, i) => {
    const angle = (i / PLANETS.length) * Math.PI * 2 + 0.35;
    const dist = 620 + (i % 3) * 420;
    return {
      ...def,
      x: WORLD_WIDTH / 2 + Math.cos(angle) * dist,
      y: WORLD_HEIGHT / 2 + Math.sin(angle) * dist * 0.72,
      surveyed: false,
      scanProgress: 0,
      moons: rangeInt(rng, 0, 2),
      seed: rangeInt(rng, 1, 9999),
    };
  });

  const station = { x: WORLD_WIDTH / 2, y: WORLD_HEIGHT / 2 + 210, radius: 46 };

  const asteroids = [];
  for (let i = 0; i < 46; i++) {
    asteroids.push({
      x: range(rng, 120, WORLD_WIDTH - 120),
      y: range(rng, 120, WORLD_HEIGHT - 120),
      radius: range(rng, 14, 34),
      spin: range(rng, -0.6, 0.6),
      angle: range(rng, 0, Math.PI * 2),
      seed: rangeInt(rng, 1, 9999),
    });
  }

  const salvage = [];
  for (let i = 0; i < 14; i++) {
    salvage.push({ x: range(rng, 150, WORLD_WIDTH - 150), y: range(rng, 150, WORLD_HEIGHT - 150), taken: false });
  }
  const fuel = [];
  for (let i = 0; i < 10; i++) {
    fuel.push({ x: range(rng, 150, WORLD_WIDTH - 150), y: range(rng, 150, WORLD_HEIGHT - 150), taken: false });
  }
  const cores = [];
  for (let i = 0; i < 6; i++) {
    const p = planets[i];
    const a = range(rng, 0, Math.PI * 2);
    cores.push({
      x: p.x + Math.cos(a) * (p.ring + 90),
      y: p.y + Math.sin(a) * (p.ring + 90),
      taken: false,
      planet: p.name,
    });
  }

  const stars = [];
  for (let i = 0; i < 260; i++) {
    stars.push({ x: range(rng, 0, WORLD_WIDTH), y: range(rng, 0, WORLD_HEIGHT), size: range(rng, 0.6, 2.2), twinkle: range(rng, 0, Math.PI * 2) });
  }

  return {
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    star: { x: WORLD_WIDTH / 2, y: WORLD_HEIGHT / 2, radius: 130, flareRadius: 260 },
    planets,
    station,
    asteroids,
    salvage,
    fuel,
    cores,
    stars,
  };
}
