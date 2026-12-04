// Starlight Cartographer — canvas drawing, HUD and discovery log.
// One clear job: turn the world state into a picture. It never changes
// the state, except for stashing the camera so clicks can pick planets.

import { WORLD, MISSION, COLORS } from "./config.js";
import { chartedCount } from "./world.js";

let stars = null;
function starfield() {
  if (stars) return stars;
  stars = [];
  let seed = 1234567;
  const rnd = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  for (let i = 0; i < 420; i++) {
    stars.push({
      x: rnd() * WORLD.width,
      y: rnd() * WORLD.height,
      r: 0.6 + rnd() * 1.8,
      tw: rnd() * Math.PI * 2,
    });
  }
  return stars;
}

export function cameraFor(state, viewW, viewH) {
  const cx = Math.max(0, Math.min(WORLD.width - viewW, state.ship.x - viewW / 2));
  const cy = Math.max(0, Math.min(WORLD.height - viewH, state.ship.y - viewH / 2));
  const shift = state._camShift || { x: 0, y: 0 };
  return { x: cx + shift.x, y: cy + shift.y };
}

export function render(ctx, state, viewW, viewH, time) {
  const cam = cameraFor(state, viewW, viewH);
  state._camera = cam;
  drawSpace(ctx, cam, viewW, viewH, time);
  drawStar(ctx, cam);
  if (state.navTarget) drawNavLine(ctx, state, cam);
  for (const p of state.planets) drawPlanet(ctx, p, cam, time);
  if (state.scanPulse) drawScanPulse(ctx, state.scanPulse, cam);
  drawShip(ctx, state, cam, time);
  drawHud(ctx, state, viewW, viewH);
  drawLog(ctx, state, viewW, viewH);
  if (state.banner && state.bannerTime > 0) drawBanner(ctx, state, viewW);
  if (state.message && state.messageTime > 0) drawMessage(ctx, state, viewW, viewH);
  if (state.screen === "title") drawTitle(ctx, viewW, viewH, time);
  if (state.screen === "paused") drawPaused(ctx, viewW, viewH);
  if (state.screen === "victory" || state.screen === "gameover") drawEnd(ctx, state, viewW, viewH);
}

function drawSpace(ctx, cam, viewW, viewH, time) {
  const g = ctx.createLinearGradient(0, 0, 0, viewH);
  g.addColorStop(0, COLORS.spaceTop);
  g.addColorStop(1, COLORS.spaceBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, viewW, viewH);
  for (const s of starfield()) {
    const sx = s.x - cam.x;
    const sy = s.y - cam.y;
    if (sx < -4 || sx > viewW + 4 || sy < -4 || sy > viewH + 4) continue;
    const a = 0.45 + 0.55 * Math.abs(Math.sin(time * 0.7 + s.tw));
    ctx.globalAlpha = a;
    ctx.fillStyle = "#e2e8f0";
    ctx.beginPath();
    ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawStar(ctx, cam) {
  const x = WORLD.starX - cam.x;
  const y = WORLD.starY - cam.y;
  const r = WORLD.starRadius;
  const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * 1.6);
  g.addColorStop(0, "rgba(253, 224, 71, 0.95)");
  g.addColorStop(0.35, "rgba(249, 115, 22, 0.55)");
  g.addColorStop(1, "rgba(249, 115, 22, 0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r * 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fde68a";
  ctx.beginPath();
  ctx.arc(x, y, r * 0.55, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#1e293b";
  ctx.font = "bold 15px monospace";
  ctx.textAlign = "center";
  ctx.fillText("VEIL STAR", x, y + r + 24);
}

function drawPlanet(ctx, p, cam, time) {
  const x = p.x - cam.x;
  const y = p.y - cam.y;
  if (p.ring) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.35);
    ctx.strokeStyle = "rgba(251, 191, 36, 0.75)";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.ellipse(0, 0, p.radius * 1.8, p.radius * 0.42, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  const g = ctx.createRadialGradient(x - p.radius * 0.35, y - p.radius * 0.35, p.radius * 0.1, x, y, p.radius);
  g.addColorStop(0, p.color);
  g.addColorStop(1, p.dark);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, p.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.25)";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  if (p.kind === "lava world") {
    ctx.strokeStyle = "rgba(254, 215, 130, 0.8)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, p.radius * 0.55, 0.4 + Math.sin(time) * 0.2, 2.2);
    ctx.stroke();
  }
  if (p.kind === "ice world" || p.kind === "comet") {
    ctx.strokeStyle = "rgba(255,255,255,0.85)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - p.radius * 0.5, y + p.radius * 0.2);
    ctx.lineTo(x + p.radius * 0.1, y - p.radius * 0.3);
    ctx.lineTo(x + p.radius * 0.6, y + p.radius * 0.35);
    ctx.stroke();
  }
  if (p.charted) {
    ctx.fillStyle = COLORS.good;
    ctx.beginPath();
    ctx.arc(x + p.radius * 0.7, y - p.radius * 0.7, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#052e16";
    ctx.font = "bold 12px monospace";
    ctx.textAlign = "center";
    ctx.fillText("✓", x + p.radius * 0.7, y - p.radius * 0.7 + 4);
  } else if (p.scanned) {
    ctx.strokeStyle = COLORS.accent;
    ctx.setLineDash([5, 4]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, p.radius + 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 14px monospace";
  ctx.textAlign = "center";
  ctx.fillText(p.name.toUpperCase(), x, y + p.radius + 20);
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = "12px monospace";
  ctx.fillText(p.kind + " · " + p.helium + " He-3" + (p.needsScan && !p.scanned ? " · SCAN FIRST" : ""), x, y + p.radius + 37);
}

function drawNavLine(ctx, state, cam) {
  const t = state.navTarget;
  ctx.save();
  ctx.strokeStyle = "rgba(59, 130, 246, 0.7)";
  ctx.setLineDash([8, 6]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(state.ship.x - cam.x, state.ship.y - cam.y);
  ctx.lineTo(t.x - cam.x, t.y - cam.y);
  ctx.stroke();
  ctx.restore();
}

function drawScanPulse(ctx, pulse, cam) {
  const t = pulse.age / 1.4;
  const r = 30 + t * MISSION.scanRange;
  ctx.save();
  ctx.globalAlpha = 1 - t;
  ctx.strokeStyle = "#38bdf8";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(pulse.x - cam.x, pulse.y - cam.y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = (1 - t) * 0.5;
  ctx.strokeStyle = "#7dd3fc";
  ctx.beginPath();
  ctx.arc(pulse.x - cam.x, pulse.y - cam.y, r * 0.7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawShip(ctx, state, cam, time) {
  const s = state.ship;
  const x = s.x - cam.x;
  const y = s.y - cam.y;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(s.angle + Math.PI / 2);
  if (s.thrusting) {
    const flick = 14 + Math.sin(time * 40) * 6;
    const g = ctx.createLinearGradient(0, 12, 0, 12 + flick + 14);
    g.addColorStop(0, "#fde68a");
    g.addColorStop(1, "rgba(249, 115, 22, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-6, 12);
    ctx.lineTo(0, 12 + flick + 12);
    ctx.lineTo(6, 12);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = "#e2e8f0";
  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -18);
  ctx.lineTo(11, 12);
  ctx.lineTo(4, 7);
  ctx.lineTo(-4, 7);
  ctx.lineTo(-11, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#38bdf8";
  ctx.beginPath();
  ctx.arc(0, -4, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 12px monospace";
  ctx.textAlign = "center";
  ctx.fillText("SS CARTOGRAPHER", x, y + 34);
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = COLORS.hudPanel;
  ctx.strokeStyle = COLORS.hudBorder;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();
}

function drawHud(ctx, state, viewW, viewH) {
  panel(ctx, 12, 12, 330, 118);
  ctx.textAlign = "left";
  ctx.fillStyle = COLORS.accent;
  ctx.font = "bold 17px monospace";
  ctx.fillText("STARLIGHT CARTOGRAPHER", 24, 36);
  ctx.fillStyle = COLORS.hudText;
  ctx.font = "15px monospace";
  ctx.fillText("HELIUM-3  " + state.helium + " / " + MISSION.heliumTarget, 24, 60);
  ctx.fillText("CHARTED   " + chartedCount(state) + " / " + state.planets.length + " worlds", 24, 82);
  ctx.fillText("SCORE     " + state.score, 24, 104);
  const mins = Math.floor(state.timeLeft / 60);
  const secs = Math.floor(state.timeLeft % 60);
  ctx.fillStyle = state.timeLeft < 90 ? COLORS.danger : COLORS.hudText;
  ctx.fillText("TIME      " + mins + ":" + String(secs).padStart(2, "0"), 24, 126 - 0);
  // Fuel bar, bottom left.
  panel(ctx, 12, viewH - 58, 330, 46);
  ctx.fillStyle = COLORS.hudText;
  ctx.font = "bold 13px monospace";
  ctx.fillText("FUEL", 24, viewH - 32);
  const fw = 220 * Math.max(0, state.fuel / MISSION.maxFuel);
  ctx.fillStyle = "#1e293b";
  ctx.fillRect(80, viewH - 44, 220, 16);
  ctx.fillStyle = state.fuel < 25 ? COLORS.danger : COLORS.good;
  ctx.fillRect(80, viewH - 44, fw, 16);
  ctx.fillStyle = COLORS.hudText;
  ctx.fillText(Math.round(state.fuel) + "%", 308, viewH - 31);
  // Controls hint, bottom centre-right, clear of the fuel bar.
  ctx.textAlign = "left";
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = "12px monospace";
  ctx.fillText("WASD thrust · SPACE brake · E scan · L land · CLICK planet = course · P pause", 356, viewH - 30);
}

function drawLog(ctx, state, viewW, viewH) {
  const w = 372;
  const h = 218;
  panel(ctx, viewW - w - 12, 12, w, h);
  ctx.textAlign = "left";
  ctx.fillStyle = COLORS.accent;
  ctx.font = "bold 14px monospace";
  ctx.fillText("DISCOVERY LOG", viewW - w + 12, 36);
  ctx.fillStyle = COLORS.logText;
  ctx.font = "12px monospace";
  state.log.slice(0, 8).forEach((line, i) => {
    ctx.fillText(wrapLine(line, 46), viewW - w + 12, 58 + i * 20);
  });
  void viewH;
}

function wrapLine(line, max) {
  return line.length > max ? line.slice(0, max - 1) + "…" : line;
}

function drawBanner(ctx, state, viewW) {
  const b = state.banner;
  ctx.save();
  ctx.globalAlpha = Math.min(1, state.bannerTime);
  ctx.textAlign = "center";
  ctx.fillStyle = COLORS.accent;
  ctx.font = "bold 30px monospace";
  ctx.fillText(b.title, viewW / 2, 190);
  if (b.sub) {
    ctx.fillStyle = COLORS.hudText;
    ctx.font = "16px monospace";
    ctx.fillText(b.sub, viewW / 2, 218);
  }
  ctx.restore();
}

function drawMessage(ctx, state, viewW, viewH) {
  ctx.textAlign = "center";
  ctx.fillStyle = "#fde68a";
  ctx.font = "bold 15px monospace";
  ctx.fillText(state.message, viewW / 2, viewH - 78);
}

function drawTitle(ctx, viewW, viewH, time) {
  ctx.fillStyle = "rgba(3, 7, 18, 0.72)";
  ctx.fillRect(0, 0, viewW, viewH);
  ctx.textAlign = "center";
  ctx.fillStyle = COLORS.accent;
  ctx.font = "bold 46px monospace";
  ctx.fillText("STARLIGHT", viewW / 2, viewH / 2 - 90);
  ctx.fillText("CARTOGRAPHER", viewW / 2, viewH / 2 - 40);
  ctx.fillStyle = COLORS.hudText;
  ctx.font = "17px monospace";
  ctx.fillText("Chart all 8 worlds of the Veil Reach. Gather 500 Helium-3.", viewW / 2, viewH / 2 + 8);
  ctx.fillText("Fuel is life: thrust burns it, depots refill it. Scan before you land.", viewW / 2, viewH / 2 + 36);
  ctx.fillStyle = COLORS.good;
  ctx.font = "bold 19px monospace";
  const blink = 0.6 + 0.4 * Math.sin(time * 4);
  ctx.globalAlpha = blink;
  ctx.fillText("PRESS ENTER OR CLICK TO LAUNCH", viewW / 2, viewH / 2 + 84);
  ctx.globalAlpha = 1;
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = "13px monospace";
  ctx.fillText("WASD thrust · SPACE brake · E scan · L land · CLICK a planet to set course", viewW / 2, viewH / 2 + 118);
}

function drawPaused(ctx, viewW, viewH) {
  ctx.fillStyle = "rgba(3, 7, 18, 0.6)";
  ctx.fillRect(0, 0, viewW, viewH);
  ctx.textAlign = "center";
  ctx.fillStyle = COLORS.hudText;
  ctx.font = "bold 34px monospace";
  ctx.fillText("PAUSED", viewW / 2, viewH / 2);
  ctx.font = "15px monospace";
  ctx.fillText("Press P to resume · R to restart", viewW / 2, viewH / 2 + 34);
}

function drawEnd(ctx, state, viewW, viewH) {
  const r = state.result;
  ctx.fillStyle = "rgba(3, 7, 18, 0.78)";
  ctx.fillRect(0, 0, viewW, viewH);
  ctx.textAlign = "center";
  ctx.fillStyle = r.won ? COLORS.good : COLORS.danger;
  ctx.font = "bold 40px monospace";
  ctx.fillText(r.won ? "MISSION COMPLETE" : "MISSION FAILED", viewW / 2, viewH / 2 - 70);
  ctx.fillStyle = COLORS.hudText;
  ctx.font = "17px monospace";
  ctx.fillText(r.reason, viewW / 2, viewH / 2 - 34);
  ctx.font = "16px monospace";
  ctx.fillText("Helium-3: " + r.helium + "   ·   Worlds charted: " + r.charted + " / 8", viewW / 2, viewH / 2 + 4);
  ctx.fillText("Time bonus: +" + r.timeBonus + "   ·   FINAL SCORE: " + r.score, viewW / 2, viewH / 2 + 32);
  ctx.fillStyle = COLORS.accent;
  ctx.font = "bold 17px monospace";
  ctx.fillText("Press R to fly again", viewW / 2, viewH / 2 + 72);
}
