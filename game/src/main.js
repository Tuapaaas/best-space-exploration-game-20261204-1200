// Starlight Cartographer — game loop and screen flow.
// One clear job: own the animation loop, own which screen is showing,
// and wire input, world and rendering together. No drawing here, no physics.

import { createInput } from "./input.js";
import { createWorld, updateWorld, restartWorld, tryScan, tryLand } from "./world.js";
import { render } from "./render.js";
import { ensureAudio, playScanSound, playDiscoverySound, playLandSound, playFailSound } from "./audio.js";
import { shotState } from "./shots.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const input = createInput(canvas);
const state = createWorld();

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

// Deterministic screenshot poses: ?shot=cover | scan | title
const params = new URLSearchParams(window.location.search);
const shot = params.get("shot");
if (shot) {
  shotState(state, shot);
  if (shot === "scan") playScanSound();
}

let lastTime = performance.now();
let lastBanner = null;

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  const time = now / 1000;

  if (state.screen === "title") {
    if (input.startPressed || input.clicked) {
      ensureAudio();
      state.screen = "playing";
      playDiscoverySound();
    }
  } else if (state.screen === "playing") {
    const logBefore = state.log.length;
    const bannerBefore = state.banner;
    updateWorld(state, input, dt);
    if (state.log.length > logBefore && state.banner !== bannerBefore && state.banner) {
      playDiscoverySound();
    }
    if (input.scanPressed) playScanSound();
    if (input.landPressed) playLandSound();
    if (state.screen === "gameover" && state.result) playFailSound();
    if (input.pausePressed) state.screen = "paused";
    if (input.restartPressed) restartWorld(state);
  } else if (state.screen === "paused") {
    if (input.pausePressed) state.screen = "playing";
    if (input.restartPressed) restartWorld(state);
  } else if (state.screen === "victory" || state.screen === "gameover") {
    if (input.restartPressed) restartWorld(state);
    if (input.startPressed) restartWorld(state);
  }

  if (state.banner !== lastBanner && state.banner) playDiscoverySound();
  lastBanner = state.banner;

  render(ctx, state, canvas.width, canvas.height, time);
  input.consumeFrame();
  requestAnimationFrame(frame);
}

// Expose a tiny handle for headless play-testing: drive the ship and
// read the state back without touching the DOM.
window.__cartographer = {
  state,
  scan: () => tryScan(state),
  land: () => tryLand(state),
  restart: () => restartWorld(state),
};

requestAnimationFrame(frame);
