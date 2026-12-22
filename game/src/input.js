export function createInput() {
  const state = {
    up: false,
    down: false,
    left: false,
    right: false,
    drift: false,
    item: false
  };

  const pressed = new Set();
  const keysDown = new Set();

  function updateState() {
    state.up = keysDown.has('ArrowUp') || keysDown.has('KeyW');
    state.down = keysDown.has('ArrowDown') || keysDown.has('KeyS');
    state.left = keysDown.has('ArrowLeft') || keysDown.has('KeyA');
    state.right = keysDown.has('ArrowRight') || keysDown.has('KeyD');
    state.drift = keysDown.has('ShiftLeft') || keysDown.has('ShiftRight') || keysDown.has('KeyK');
  }

  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code) || e.key === ' ') {
      e.preventDefault();
    }

    if (!keysDown.has(e.code)) {
      keysDown.add(e.code);
      pressed.add(e.code);
      if (['Space', 'KeyE', 'KeyJ'].includes(e.code)) {
        state.item = true;
      }
    }
    updateState();
  });

  window.addEventListener('keyup', (e) => {
    keysDown.delete(e.code);
    updateState();
  });

  return {
    state,
    pressed,
    consume(code) {
      return pressed.delete(code);
    },
    clearFrame() {
      pressed.clear();
      state.item = false;
    }
  };
}
