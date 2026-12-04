// Starlight Cartographer — deterministic demo states for screenshots.
// One clear job: given a ?shot= name, pose the world exactly so the
// screenshots show the game at its best. Used only for screenshots;
// normal play never calls this file's functions.

import { MISSION } from "./config.js";
import { addLog, showBanner, tryScan } from "./world.js";

export function shotState(state, name) {
  if (name === "cover") {
    state.screen = "playing";
    state.ship.x = 2050;
    state.ship.y = 1300;
    state.ship.vx = 60;
    state.ship.vy = -20;
    state.ship.angle = -0.5;
    state.ship.thrusting = true;
    state.fuel = 78;
    state.helium = 215;
    state.score = 640;
    state.timeLeft = 512;
    // Frame Emberfall and the Veil Star around the ship.
    state.navTarget = state.planets[0];
    const ember = state.planets[0];
    const tide = state.planets[1];
    const moss = state.planets[3];
    ember.charted = true; ember.scanned = true;
    tide.charted = true; tide.scanned = true;
    moss.scanned = true;
    state.log.length = 0;
    addLog(state, "LANDED Tideglass — charted! +55 He-3, +155 pts");
    addLog(state, "SCAN Dunemere: A buried beacon hums beneath the dunes");
    addLog(state, "LANDED Emberfall — charted! +40 He-3, +140 pts");
    addLog(state, "Depots at Emberfall, Mossvale and Halo Prime refuel your tanks.");
    addLog(state, "Mission start — chart the Veil Reach. 8 worlds, 500 He-3 to win.");
    return true;
  }
  if (name === "scan") {
    state.screen = "playing";
    const dune = state.planets[2];
    state.ship.x = dune.x - 150;
    state.ship.y = dune.y - 90;
    state.ship.vx = 0;
    state.ship.vy = 0;
    state.ship.angle = 0.6;
    state.ship.thrusting = false;
    state.fuel = 64;
    state.helium = 95;
    state.score = 320;
    state.timeLeft = 588;
    state.scanPulse = { x: state.ship.x, y: state.ship.y, age: 0.45 };
    dune.scanned = true;
    state.log.length = 0;
    addLog(state, "SCAN Dunemere: A buried beacon hums beneath the dunes — it points outward, toward the ringed giant.");
    addLog(state, "LANDED Emberfall — charted! +40 He-3, +140 pts");
    addLog(state, "Mission start — chart the Veil Reach. 8 worlds, 500 He-3 to win.");
    showBanner(state, "ANOMALY FOUND", "Dunemere — A buried beacon hums beneath the dunes");
    state.bannerTime = 3.2;
    return true;
  }
  if (name === "title") {
    state.screen = "title";
    state.ship.x = 2100;
    state.ship.y = 1980;
    state.ship.thrusting = false;
    // Push the ship to the top-left corner so it sits clear of the title text.
    state._camShift = { x: 420, y: 260 };
    return true;
  }
  return false;
}

// Keep the imported scan helper reachable for future shot poses.
export function demoScan(state) {
  return tryScan(state);
}

export function shotNames() {
  return ["cover", "scan", "title"];
}

export function requiredHelium() {
  return MISSION.heliumTarget;
}
