// Starlight Cartographer — world data and tuning.
// One clear job: every number that defines the Veil Reach system lives here,
// so balancing the game means editing this file and nothing else.

export const WORLD = {
  width: 4200,
  height: 3000,
  starX: 2100,
  starY: 1500,
  starRadius: 170,
};

export const MISSION = {
  clockSeconds: 720,
  heliumTarget: 500,
  startFuel: 100,
  maxFuel: 100,
  thrustCost: 0.055,
  scanCost: 2,
  scanRange: 260,
  landRange: 78,
  refuelRate: 45,
  startHelium: 0,
};

// Each world: a place worth reaching. Outer worlds are richer but costlier
// to reach; a few hide an anomaly that only a scan reveals, and the anomaly
// points at the next rich site. `needsScan` worlds cannot be landed on
// until the player has scanned them first.
export const PLANETS = [
  {
    id: "ember",
    name: "Emberfall",
    kind: "lava world",
    x: 1560, y: 1180, radius: 64,
    color: "#e8590c", dark: "#7c2d12", ring: false,
    helium: 40, fuel: 30,
    blurb: "Rivers of cooling lava. Easy helium, close to home.",
    anomaly: null, needsScan: false, depot: true,
  },
  {
    id: "tide",
    name: "Tideglass",
    kind: "ocean world",
    x: 2480, y: 1050, radius: 58,
    color: "#38bdf8", dark: "#0c4a6e", ring: false,
    helium: 55, fuel: 20,
    blurb: "A single endless sea under thin ice. Sonar finds helium pockets.",
    anomaly: null, needsScan: false, depot: false,
  },
  {
    id: "dune",
    name: "Dunemere",
    kind: "desert world",
    x: 1150, y: 1960, radius: 52,
    color: "#f59e0b", dark: "#78350f", ring: false,
    helium: 60, fuel: 15,
    blurb: "Buried dunes hide old survey caches. Scan before landing.",
    anomaly: "A buried beacon hums beneath the dunes — it points outward, toward the ringed giant.",
    needsScan: true, depot: false,
  },
  {
    id: "moss",
    name: "Mossvale",
    kind: "jungle world",
    x: 3050, y: 1750, radius: 66,
    color: "#84cc16", dark: "#365314", ring: false,
    helium: 70, fuel: 25,
    blurb: "Canopy seas breathe helium into the air. Rich and green.",
    anomaly: null, needsScan: false, depot: true,
  },
  {
    id: "frost",
    name: "Frostbite",
    kind: "ice world",
    x: 900, y: 900, radius: 48,
    color: "#e0f2fe", dark: "#475569", ring: false,
    helium: 80, fuel: 10,
    blurb: "Cracked glaciers, frozen geysers. Cold helium, far from the star.",
    anomaly: "A geyser vent glows blue — the plume carries frozen helium crystals.",
    needsScan: true, depot: false,
  },
  {
    id: "halo",
    name: "Halo Prime",
    kind: "ringed giant",
    x: 3350, y: 950, radius: 96,
    color: "#fbbf24", dark: "#92400e", ring: true,
    helium: 120, fuel: 40,
    blurb: "The ringed giant. Its shepherd moons are pure helium ice.",
    anomaly: null, needsScan: false, depot: true,
  },
  {
    id: "ash",
    name: "Ashen Choir",
    kind: "ash world",
    x: 1750, y: 2650, radius: 56,
    color: "#a8a29e", dark: "#44403c", ring: false,
    helium: 95, fuel: 10,
    blurb: "Silent ash plains. Something sang here once — scan to hear it.",
    anomaly: "A choir of stone pillars resonates — the song maps a route to the far comet.",
    needsScan: true, depot: false,
  },
  {
    id: "comet",
    name: "Longtail Comet",
    kind: "comet",
    x: 3850, y: 2450, radius: 44,
    color: "#c4b5fd", dark: "#4c1d95", ring: false,
    helium: 150, fuel: 0,
    blurb: "The far prize. A comet of frozen helium, barely inside the Reach.",
    anomaly: null, needsScan: false, depot: false,
  },
];

export const SHIP = {
  accel: 340,
  maxSpeed: 320,
  drag: 0.35,
  radius: 14,
  startX: 2100,
  startY: 1980,
};

export const COLORS = {
  spaceTop: "#050914",
  spaceBottom: "#0b1030",
  hudPanel: "#060c1c",
  hudBorder: "#3b82f6",
  hudText: "#dbeafe",
  hudDim: "#93c5fd",
  accent: "#fbbf24",
  danger: "#f87171",
  good: "#4ade80",
  logText: "#e2e8f0",
};
