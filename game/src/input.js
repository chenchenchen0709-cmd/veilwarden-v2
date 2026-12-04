// Keyboard + mouse input for VEILWARDEN. WASD / arrows thrust, E or held
// mouse scans, click sets an autopilot waypoint, P pauses, R restarts,
// M mutes. Keys are read as a live set so the sim can poll them per frame.
export function createInput(canvas) {
  const keys = new Set();
  let mouse = { x: 0, y: 0, down: false };
  let waypoint = null;
  let clickAt = null;

  function onKeyDown(event) {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) event.preventDefault();
    keys.add(event.key.toLowerCase());
  }
  function onKeyUp(event) {
    keys.delete(event.key.toLowerCase());
  }
  function onMouseMove(event) {
    const rect = canvas.getBoundingClientRect();
    mouse = { x: event.clientX - rect.left, y: event.clientY - rect.top, down: mouse.down };
  }
  function onMouseDown(event) {
    const rect = canvas.getBoundingClientRect();
    mouse = { x: event.clientX - rect.left, y: event.clientY - rect.top, down: true };
    clickAt = { x: mouse.x, y: mouse.y };
  }
  function onMouseUp() {
    mouse = { ...mouse, down: false };
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('mousemove', onMouseMove);
  canvas.addEventListener('mousedown', onMouseDown);
  window.addEventListener('mouseup', onMouseUp);

  return {
    isDown(key) {
      return keys.has(key);
    },
    thrustVector() {
      let x = 0;
      let y = 0;
      if (keys.has('a') || keys.has('arrowleft')) x -= 1;
      if (keys.has('d') || keys.has('arrowright')) x += 1;
      if (keys.has('w') || keys.has('arrowup')) y -= 1;
      if (keys.has('s') || keys.has('arrowdown')) y += 1;
      return { x, y };
    },
    get mouse() {
      return mouse;
    },
    get waypoint() {
      return waypoint;
    },
    setWaypoint(point) {
      waypoint = point;
    },
    clearWaypoint() {
      waypoint = null;
    },
    takeClick() {
      const c = clickAt;
      clickAt = null;
      return c;
    },
    pressed(key) {
      if (!keys.has(key)) return false;
      keys.delete(key);
      return true;
    },
  };
}
