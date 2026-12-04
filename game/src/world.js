// Starlight Cartographer — game state, physics, scanning and discovery.
// One clear job: hold the whole simulation (ship, planets, fuel, clock,
// log) and advance it one step at a time. It draws nothing and hears nothing.

import { WORLD, MISSION, PLANETS, SHIP } from "./config.js";

export function createWorld() {
  const state = {
    screen: "title",
    timeLeft: MISSION.clockSeconds,
    elapsed: 0,
    fuel: MISSION.startFuel,
    helium: MISSION.startHelium,
    score: 0,
    ship: {
      x: SHIP.startX, y: SHIP.startY,
      vx: 0, vy: 0, angle: -Math.PI / 2,
      thrusting: false,
    },
    planets: PLANETS.map((p) => ({
      ...p,
      scanned: false,
      charted: false,
      harvested: false,
    })),
    log: [],
    banner: null,
    bannerTime: 0,
    scanPulse: null,
    navTarget: null,
    message: "",
    messageTime: 0,
    result: null,
  };
  addLog(state, "Mission start — chart the Veil Reach. 8 worlds, 500 He-3 to win.");
  addLog(state, "Depots at Emberfall, Mossvale and Halo Prime refuel your tanks.");
  return state;
}

export function addLog(state, text) {
  state.log.unshift(text);
  if (state.log.length > 9) state.log.length = 9;
}

export function showBanner(state, title, sub) {
  state.banner = { title, sub: sub || "" };
  state.bannerTime = 3.2;
}

export function flashMessage(state, text) {
  state.message = text;
  state.messageTime = 2.4;
}

export function nearestPlanet(state, x, y, maxDist) {
  let best = null;
  let bestD = maxDist;
  for (const p of state.planets) {
    const d = Math.hypot(p.x - x, p.y - y) - p.radius;
    if (d < bestD) { bestD = d; best = p; }
  }
  return best;
}

export function chartedCount(state) {
  return state.planets.filter((p) => p.charted).length;
}

export function updateWorld(state, input, dt) {
  if (state.screen !== "playing") return;
  state.elapsed += dt;
  state.timeLeft -= dt;
  if (state.bannerTime > 0) state.bannerTime -= dt;
  if (state.messageTime > 0) state.messageTime -= dt;
  if (state.scanPulse) {
    state.scanPulse.age += dt;
    if (state.scanPulse.age > 1.4) state.scanPulse = null;
  }

  const ship = state.ship;
  const thrusting = (input.thrustX !== 0 || input.thrustY !== 0) && state.fuel > 0;
  ship.thrusting = thrusting;
  if (thrusting) {
    const len = Math.hypot(input.thrustX, input.thrustY) || 1;
    ship.vx += (input.thrustX / len) * SHIP.accel * dt;
    ship.vy += (input.thrustY / len) * SHIP.accel * dt;
    ship.angle = Math.atan2(input.thrustY, input.thrustX);
    state.fuel = Math.max(0, state.fuel - MISSION.thrustCost * 60 * dt);
  }
  if (input.brake) {
    ship.vx *= Math.pow(0.12, dt);
    ship.vy *= Math.pow(0.12, dt);
  }
  const drag = Math.pow(1 - SHIP.drag, dt);
  ship.vx *= drag;
  ship.vy *= drag;
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > SHIP.maxSpeed) {
    ship.vx = (ship.vx / speed) * SHIP.maxSpeed;
    ship.vy = (ship.vy / speed) * SHIP.maxSpeed;
  }
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  ship.x = Math.max(40, Math.min(WORLD.width - 40, ship.x));
  ship.y = Math.max(40, Math.min(WORLD.height - 40, ship.y));

  if (input.clicked) {
    const target = planetAtScreenPoint(state, input.clicked);
    if (target) {
      state.navTarget = target;
      flashMessage(state, "Course set: " + target.name + " — " + target.kind);
    } else {
      state.navTarget = null;
    }
  }

  if (input.scanPressed) tryScan(state);
  if (input.landPressed) tryLand(state);

  // Refuel slowly while parked at a depot world.
  const near = nearestPlanet(state, ship.x, ship.y, 40);
  if (near && near.depot && speed < 25 && state.fuel < MISSION.maxFuel) {
    state.fuel = Math.min(MISSION.maxFuel, state.fuel + MISSION.refuelRate * dt);
  }

  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    endMission(state, false, "The mission clock ran out.");
    return;
  }
  if (state.fuel <= 0 && speed < 8) {
    const stranded = nearestPlanet(state, ship.x, ship.y, 400) === null;
    if (stranded) {
      endMission(state, false, "Out of fuel, adrift in deep space.");
      return;
    }
  }
  if (chartedCount(state) === state.planets.length || state.helium >= MISSION.heliumTarget) {
    endMission(state, true, chartedCount(state) === state.planets.length
      ? "Every world in the Veil Reach is charted."
      : "Helium-3 target reached — the fleet can refuel.");
  }
}

export function tryScan(state) {
  const ship = state.ship;
  if (state.fuel < MISSION.scanCost) {
    flashMessage(state, "Not enough fuel to run a scan.");
    return false;
  }
  state.fuel -= MISSION.scanCost;
  state.scanPulse = { x: ship.x, y: ship.y, age: 0 };
  const target = nearestPlanet(state, ship.x, ship.y, MISSION.scanRange);
  if (!target) {
    flashMessage(state, "Scan complete — nothing but dust in range.");
    addLog(state, "Scan: empty space. No body within range.");
    return false;
  }
  target.scanned = true;
  if (target.anomaly) {
    addLog(state, "SCAN " + target.name + ": " + target.anomaly);
    showBanner(state, "ANOMALY FOUND", target.name + " — " + target.anomaly);
    state.score += 60;
  } else {
    addLog(state, "SCAN " + target.name + ": " + target.kind + " — " + target.blurb);
    showBanner(state, "SCANNED: " + target.name.toUpperCase(), target.kind + " · " + target.helium + " He-3 here");
    state.score += 25;
  }
  return true;
}

export function tryLand(state) {
  const ship = state.ship;
  const target = nearestPlanet(state, ship.x, ship.y, MISSION.landRange);
  if (!target) {
    flashMessage(state, "No world close enough to land on. Fly closer.");
    return false;
  }
  if (target.needsScan && !target.scanned) {
    flashMessage(state, target.name + " is uncharted — scan it first (E).");
    addLog(state, "LANDING DENIED at " + target.name + ": scan required.");
    return false;
  }
  if (target.charted) {
    flashMessage(state, target.name + " is already charted.");
    return false;
  }
  target.charted = true;
  target.harvested = true;
  state.helium += target.helium;
  state.score += 100 + target.helium;
  ship.vx = 0;
  ship.vy = 0;
  addLog(state, "LANDED " + target.name + " — charted! +" + target.helium + " He-3, +" + (100 + target.helium) + " pts");
  showBanner(state, "CHARTED: " + target.name.toUpperCase(),
    "+" + target.helium + " Helium-3  ·  " + chartedCount(state) + " of " + state.planets.length + " worlds charted");
  return true;
}

export function endMission(state, won, reason) {
  state.screen = won ? "victory" : "gameover";
  const timeBonus = won ? Math.round(state.timeLeft) * 2 : 0;
  state.score += timeBonus;
  state.result = {
    won,
    reason,
    helium: state.helium,
    charted: chartedCount(state),
    timeBonus,
    score: state.score,
  };
  addLog(state, (won ? "MISSION COMPLETE: " : "MISSION FAILED: ") + reason);
}

export function restartWorld(state) {
  const fresh = createWorld();
  Object.keys(state).forEach((k) => { delete state[k]; });
  Object.assign(state, fresh);
  state.screen = "playing";
}

// Convert a canvas click into a world-space planet pick, using the
// camera the renderer reports through this helper's arguments.
export function planetAtScreenPoint(state, point) {
  if (!state._camera) return null;
  const wx = point.x + state._camera.x;
  const wy = point.y + state._camera.y;
  let best = null;
  let bestD = Infinity;
  for (const p of state.planets) {
    const d = Math.hypot(p.x - wx, p.y - wy);
    if (d < p.radius + 26 && d < bestD) { bestD = d; best = p; }
  }
  return best;
}
