// Starlight Cartographer — keyboard and mouse input.
// One clear job: turn raw DOM events into a small, stable input state
// the rest of the game reads every frame. No game logic lives here.

export function createInput(canvas) {
  const keys = new Set();
  const input = {
    keys,
    thrustX: 0,
    thrustY: 0,
    mouseX: 0,
    mouseY: 0,
    clicked: null,
    scanPressed: false,
    landPressed: false,
    pausePressed: false,
    restartPressed: false,
    startPressed: false,
    brake: false,
  };

  function recomputeThrust() {
    let x = 0;
    let y = 0;
    if (keys.has("ArrowLeft") || keys.has("KeyA")) x -= 1;
    if (keys.has("ArrowRight") || keys.has("KeyD")) x += 1;
    if (keys.has("ArrowUp") || keys.has("KeyW")) y -= 1;
    if (keys.has("ArrowDown") || keys.has("KeyS")) y += 1;
    input.thrustX = x;
    input.thrustY = y;
    input.brake = keys.has("Space");
  }

  window.addEventListener("keydown", (event) => {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(event.code)) {
      event.preventDefault();
    }
    if (event.repeat) return;
    keys.add(event.code);
    if (event.code === "KeyE") input.scanPressed = true;
    if (event.code === "KeyL") input.landPressed = true;
    if (event.code === "KeyP" || event.code === "Escape") input.pausePressed = true;
    if (event.code === "KeyR") input.restartPressed = true;
    if (event.code === "Enter") input.startPressed = true;
    recomputeThrust();
  });

  window.addEventListener("keyup", (event) => {
    keys.delete(event.code);
    recomputeThrust();
  });

  canvas.addEventListener("mousemove", (event) => {
    const rect = canvas.getBoundingClientRect();
    input.mouseX = event.clientX - rect.left;
    input.mouseY = event.clientY - rect.top;
  });

  canvas.addEventListener("click", (event) => {
    const rect = canvas.getBoundingClientRect();
    input.clicked = {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    };
  });

  // The game loop calls this after each frame so one-shot presses
  // (scan, land, pause) fire exactly once per key press or click.
  input.consumeFrame = function consumeFrame() {
    input.scanPressed = false;
    input.landPressed = false;
    input.pausePressed = false;
    input.restartPressed = false;
    input.startPressed = false;
    input.clicked = null;
  };

  return input;
}
