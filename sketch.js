// noprotect
// ============================ 1. SETTINGS ============================
// ----- Colour palette: the colours shared across all three stages -----
const cream = "#f4f1ec",
  sky = "#7ec0e3", 
  navy = "#0a0e58", 
  orange = "#fd4e17", 
  royal = "#0d39a4", 
  black = "#020202"; 

// Helper: builds an array of n items, using fillFunction(i) to create each one
function buildArray(n, fillFunction) {
  let outputArray = []; 
  for (let i = 0; i < n; i++) outputArray.push(fillFunction(i)); 
  return outputArray; 
}

// ----- Images -----
const trash = [
  "images/ora1.svg",
  "images/ora2.svg",
  "images/ora3.svg",
  "images/ora4.svg", // indexes 0–3: organic waste
  "images/paper1.svg",
  "images/paper2.svg",
  "images/paper3.svg",
  "images/paper4.svg", // indexes 4–7: paper
  "images/plastic1.svg",
  "images/plastic2.svg",
  "images/plastic3.svg", // indexes 8–10: plastic
];
const bin = "images/bin.svg"; // the rubbish bin used in stage 1
const bbw = "images/bbw.jpg"; // background paper texture

// ----- Music / Sound effects -----
const sound = {
  music: "sound/bgambient.wav", // looping background ambience
  cut: "sound/explore2.wav", // loaded, but nothing plays it yet
  popup: "sound/popup.wav", // grabbing trash (stage 1) and pop-ups (stage 2)
  explore: "sound/explore.wav", // the explosion (stage 2) and cutting a rope (stage 3)
  dropping: "sound/dropping.wav", // binning trash, ropes dropping, hovering
  throw: "sound/Throw.wav", // grabbing, throwing and landing (stage 3)
};
// Volume for each action (0 = silent, 1 = full)
const volume = {
  music: 0.35,
  grab: 0.8,
  bin: 0.9,
  pop: 0.5,
  boom: 1,
  fall: 0.45,
  cut: 0.6,
  drop: 0.7,
  hover: 0.5,
  throw: 0.5,
};
const soundGap = 70; // minimum gap (ms) before the same sound can play again, so they don't pile up

// ----- Fonts: cùng bộ chữ với Everyday Trace -----
const fontName = "neue-haas-grotesk-display";
const bodyFontName = "Reckless";
const fontLink = "https://use.typekit.net/wey3gcq.css";

// ----- Narration: the sentences shown in each stage, in order of appearance -----
const context = {
  stage1: [
    "There is quite a lot of waste here. Can you drag each item into the correct bin?",
    "Did you know that each type of waste has its own information? Click to find out more...",
    "All cleaned up! Double-click on the bins to discover what comes next...",
  ],
  stage2: [
    "But what happens when waste continues to accumulate in our environment?",
    "What if it keeps growing until the environment reaches its limit?",
  ],
  stage3: [
    "Let's find out. Click on the waste items below to explore their impact.",
    "Every item you discard contributes to the growing impact of climate change.\nKeep clicking to uncover the effects of continued waste generation.",
    "Take a look at the heatmap! Click and throw it away!\nIt reveals the potential environmental impact if we continue generating waste at this rate.",
  ],
};
// Text for the buttons and other interface labels
const label = {
  on: "Sound on",
  off: "Sound off",
  refresh: "Refresh",
  loading: "Loading...",
  cool: "Cooler",
  hot: "Hotter",
  warm: "Future warming: +",
};

// ----- Trash info: the content of each item's information card -----
class WasteInfo {
  constructor(title, pics, composition, summary, total, fact, note, footnote) {
    Object.assign(this, {
      title,
      pics,
      composition,
      summary,
      total,
      fact,
      note,
      footnote,
    });
    this.unit = "kg\u00a0CO₂e per\u00a0kg"; // \u00a0 = non-breaking space, so these words stay together
  }
}
// Lines shared by more than one card
const thermal = "Most emissions come from N₂O during thermal treatment."; 
const nitrous = "99.9%\u00a0N₂O · 0.1%\u00a0CH₄"; 
// One card per category: 0 = paper, 1 = organic, 2 = plastic, 3 = landfill
const info = [
  new WasteInfo(
    "PAPER",
    [4, 5, 6, 7],
    nitrous,
    thermal,
    "0.0167",
    "Burning paper releases biogenic CO₂,",
    "which is excluded from the reported CO₂e total."
  ),
  new WasteInfo(
    "ORGANIC",
    [0, 1, 2, 3],
    nitrous,
    thermal,
    "0.0155",
    "Organic waste releases methane",
    "when it decomposes without oxygen in landfills."
  ),
  new WasteInfo(
    "PLASTIC",
    [8, 9, 10],
    "98.8%\u00a0CO₂ · 1.2%\u00a0N₂O",
    "Almost all emissions come from fossil CO₂.",
    "2.336",
    "Burning plastic releases large amounts",
    "of fossil carbon dioxide."
  ),
  // LANDFILL can use any of the images
  new WasteInfo(
    "LANDFILL",
    buildArray(11, (i) => i),
    "45–60%\u00a0CH₄ · 40–60%\u00a0CO₂",
    "Methane and carbon dioxide make up most landfill gas by volume.",
    "0.5025*",
    "Organic materials produce methane",
    "as they decompose without oxygen."
  ),
];

// ----- Animation and layout settings -----
// Typewriter effect: characters per second, pause between sentences (ms),
// fade-out time on explosion (s), font size and top position (fractions of the screen)
const typing = { speed: 28, pause: 4000, fade: 0.8, size: 0.026, top: 0.05 };
// Stage 3 text: x position, font size, line spacing, gap above the hanging bar, max width, wait before the last sentence (ms)
const panel = { x: 35, size: 22, line: 1.5, gap: 24, width: 900, end: 1500 };
const fade = { show: 2.4, hide: 1.2 }; // scene fade-in / fade-out time, in seconds
const zoom = { time: 1.8, scale: 8, whenDone: true }; // Zoom into the bin: duration (s), final scale, only after all the rubbish is cleared
const sharp = 1.5; // maximum pixel density (higher = sharper, but heavier to run)
const binSize = { height: 0.55, width: 0.38 }; // bin size as a fraction of the screen
const spread = { size: 0.5, tilt: 12, gap: 10, margin: 18 }; // stage 1 trash: starting size, max tilt (degrees), gap between items, screen margin
const card = { size: 14, padding: 8, fill: cream, title: orange, ink: black }; // info card: font size, padding, background, title colour, text colour
const paint = { bin: "", trash: "" }; // recolour the images with a hex colour; "" keeps the original colours
const shake = { time: 500, angle: 0.035 }; // bin shake: duration (ms), tilt (radians)
const smoke = { count: 16, speed: 2, fade: 5, fill: cream }; // smoke after binning: number of puffs, rise speed, fade speed, colour
const ring = { count: 28, zoom: 1.0, gap: 0.003, speed: 0.12 }; // stage 2 ring: number of images, radius, spacing, rotation speed

// Stage 2 pop-ups: the pictures and shapes bursting out from the middle
const popup = {
  every: 300, // time between pop-ups (ms)
  time: 0.25, // how long each one takes to inflate (s)
  bounce: 1.2, // how springy the pop is
  push: 0.08, // how hard objects shove each other aside
  gap: 0.006, // space kept between objects
  max: 90, // maximum number of objects
  imageMin: 0.12,
  imageMax: 0.28, // picture size range
  shapeMin: 0.04,
  shapeMax: 0.13, // shape size range
  colors: [sky, navy, orange, royal, black], // colours the shapes are picked from
};
const bag = { padding: 0.035, soft: 8, ease: 0.15, fill: cream }; // cream "bag" around the pop-ups: padding, smoothing passes, easing, colour
const boom = { speed: 1.5, time: 2.2, debris: 30 }; // explosion: speed, duration (s), number of extra fragments

// Stage 3 layout, designed on a 1920×1080 frame and scaled to fit any screen
const board = {
  width: 1920,
  height: 1080,
  rail: 150, // height of the hanging bar
  floor: 44, // distance from the bottom of the heatmap to the floor
  trashX: 35, // left edge of the trash area
  heatX: 975,
  heatY: 50, // top-left corner of the heatmap
  cols: 52,
  rows: 50,
  cell: 17.6, // heatmap grid: columns, rows, cell size
};
// Trash that hangs and falls in stage 3
const piece = {
  size: 180, // maximum item size
  area: 620000, // shrinks items when there are lots of them
  hangMin: 0.88, // smallest random size while hanging
  fallMin: 0.65,
  fallMax: 1.35, // size multiplier range once it falls
  tilt: 0.2, // maximum resting angle (radians)
  gravity: 0.6,
  pull: 0.0002, // gentle pull towards the middle
};
// Ropes holding the trash
const rope = {
  min: 5,
  max: 7,
  each: 4,
  delay: 70, // number of ropes (min–max), items per rope, frames before a new item drops
  shortMin: 130,
  shortMax: 160,
  long: 160, // rope lengths
  weight: 1.6,
  alpha: 220, // line thickness, opacity
  hover: 0.11,
  time: 2.2,
  sway: 0.022, // swing on hover, swing duration (s), idle sway
  lag: 0.06,
  curve: 2.2,
  sag: 4, // how much the rope lags behind and curves
};
const toss = { impact: 3.5, step: 70, speed: 6 }; // sound triggers: landing impact, drag distance per whoosh, minimum throw speed
const flow = { speed: 0.14, scale: 2.2 }; // heatmap motion: flow speed, noise scale
// Heatmap gradient: [position from 0 to 1, colour]
const flowColors = [
  [0, black],
  [0.25, navy],
  [0.48, royal],
  [0.7, sky],
  [0.85, cream],
  [1, orange],
];
// Gradient for the heated areas (hotspots)
const hotColors = [
  [0, sky],
  [0.3, cream],
  [1, orange],
];
// Hotspot behaviour
const glow = {
  size: 1.9, // size of the hot core
  spread: 1.1, // how much further the halo grows
  seconds: 5, // time it takes to spread (s)
  popup: 0.07, // how quickly the heat appears
  halo: 0.4, // halo strength
  flood: 0.85, // how high the heat can rise from the bottom
  strength: 0.78, // opacity of that rising heat
};
const warming = { step: 0.07, max: 2, text: 12 }; // warming readout: °C added per click, maximum °C, font size
const paperLook = { heat: 0.4, dark: 0.6, gain: 1, max: 1600 }; // paper texture: opacity (heatmap / dark background), contrast, max image size

// ============================ 2. STATE ============================
// Variables that change while the sketch is running

// Loading status
let ready = false,
  fontReady = false,
  error = ""; 
let stage = 0,
  stageStart = 0,
  leaveAt = 0,
  resizeTimer; // current stage, when it started, when Refresh was clicked, resize timer
let note = "",
  noteStart = 0,
  music,
  menu,
  soundOn = true; // sentence being typed, when it started, music, button bar, sound toggle
const audio = {},
  lastPlayed = {},
  wordW = {}; // sound library, last play times, cached word widths
let paper,
  paperBlend = "hard-light",
  flowArt,
  flowStops,
  hotStops; // paper texture, heatmap canvas and gradients
let binPic, onePics, twoPics, threePics; // processed images for each stage
// ----- Stage 1 -----
let waste = [],
  wastePick = [],
  puffs = [],
  picked = null,
  binSprite;
let stdSize = 0,
  sizeKey = "",
  grabX,
  grabY,
  pressX,
  pressY; // trash size, screen size it was worked out for, drag offset, press position
let zoomStart = 0,
  shakeStart = -99999;
// ----- Stage 2 -----
const ND = 96; // number of points on each outline
// 96 directions around the circle, each stored as [cos, sin]
const DIRS = buildArray(ND, (i) => [
  Math.cos((i * 2 * Math.PI) / ND),
  Math.sin((i * 2 * Math.PI) / ND),
]);
let blobs = [],
  sprites = [],
  ringArt,
  bagR,
  unit,
  cx,
  cy;
let ringIndex,
  ringAngle = 0,
  lastSpawn,
  boomTime,
  state; // state: grow → boom → gone
// ----- Stage 3 -----
let hm, zone, floorY, KY, heatMask; // heatmap frame, trash area, floor, height ratio, heat canvas
let items = [],
  slots = [],
  hangSize,
  warm = 0,
  warmGoal = 0,
  flood = 0;
let held = null,
  grip,
  pressAt,
  lastTouch,
  clicked = false,
  doneAt = 0;

// ============================ 3. SMALL HELPERS ============================
const clamp = (v) => Math.min(1, Math.max(0, v)); // keeps v between 0 and 1
const ease = (v) => clamp(v) * clamp(v) * (3 - 2 * clamp(v)); // smooth start and stop
const shown = () => millis() - stageStart >= fade.show * 1000; // true once the scene has fully faded in
const fontOf = (size, weight = 400) =>
  `${weight} ${size}px "${weight >= 500 ? fontName : bodyFontName}", ${weight >= 500 ? "sans-serif" : "Georgia, serif"}`;
const letters = (ms) => Math.max(0, Math.floor((ms / 1000) * typing.speed)); // number of characters typed so far
const scaleFit = () => Math.min(width / board.width, height / board.height); // how much to scale the design frame
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)); // "#rrggbb" → [r, g, b]
const ink = (a) => `rgba(0,0,0,${a})`; // black with the given opacity
const reader = (c) => c.getContext("2d", { willReadFrequently: true }); // context optimised for reading pixels


// Creates an off-screen canvas (at least 1×1 px)
function newCanvas(w, h) {
  const c = document.createElement("canvas"); 
  c.width = Math.max(1, Math.round(w)); 
  c.height = Math.max(1, Math.round(h));
  return c;
}

// Creates a canvas, then draws the source image (`src`) to fit it exactly
function drawnCanvas(src, w, h) {
  const c = newCanvas(w, h);
  c.getContext("2d").drawImage(src, 0, 0, c.width, c.height);
  return c;
}

// Width of the longest sentence at the given font size
function widest(lines, size) {
  drawingContext.save();
  drawingContext.font = fontOf(size);
  const w = Math.max(...lines.map((l) => drawingContext.measureText(l).width));
  drawingContext.restore();
  return w;
}

// Updates the sentence being typed; typing only restarts when the sentence changes
function setNote(next) {
  if (next === note) return; 
  note = next;
  noteStart = millis(); 
}

// ============================ 4. SETUP & DRAW ============================
// p5 runs this once at the start
function setup() {
  Object.assign(document.body.style, {
    margin: "0",
    overflow: "hidden",
    background: black,
  });
  pixelDensity(Math.min(sharp, window.devicePixelRatio));
  createCanvas(windowWidth, windowHeight); // full-screen canvas
  Object.assign(drawingContext.canvas.style, {
    position: "fixed",
    left: "0",
    top: "0",
  }); // pin it to the top-left corner
  frameRate(60);
  noiseDetail(2, 0.5);
  noiseSeed(floor(random(99999))); // a different heatmap every time
  textFont(fontName);

  // Work out the stage 3 areas: heatmap, trash zone and floor
  hm = {
    x: board.heatX,
    y: board.heatY,
    w: board.cols * board.cell,
    h: board.rows * board.cell,
  };
  zone = { x: board.trashX, w: hm.w }; 
  floorY = hm.y + hm.h + board.floor; 
  KY = hm.h / (floorY - board.rail); // maps the trash area's height onto the heatmap

  flowStops = flowColors.map(([v, c]) => [v, ...rgb(c)]); 
  hotStops = hotColors.map(([v, c]) => [v, ...rgb(c)]);
  flowArt = newCanvas(1, 1); 
  heatMask = reader(newCanvas(board.cols, board.rows)); // small canvas for drawing hotspots

  for (const name in sound) audio[name] = new Audio(sound[name]); 
  music = audio.music;
  music.loop = true; 
  music.volume = volume.music;
  startMusic();
  window.addEventListener("pointerdown", startMusic); // if autoplay is blocked, start on the first click

  addFont(); 
  makeButtons(); 
  loadAll(); 
}


// p5 runs this every frame
function draw() {
  background(black);
  noStroke();
  if (!ready || !fontReady) {
  // Show "Loading" until all assets have finished loading
    fill(cream);
    textSize(18);
    textAlign(CENTER, CENTER);
    text(error || label.loading, width / 2, height / 2);
    return; 
  }
  if (!stage) goStage(1); 
  [drawStage1, drawStage2, drawStage3][stage - 1](); 
  drawFade(); 
}

// ============================ 5. SCENE TRANSITIONS ============================
// Switches to stage n and builds it from scratch
function goStage(n) {
  console.log("go to stage", n);
  stage = n;
  note = ""; 
  noteStart = 0;
  leaveAt = 0;
  if (n === 1) wastePick = pickTrash(); 
  if (n === 2) ringIndex = pickRingIndex(); 
  buildStage();
  stageStart = millis();
}

// Builds (or rebuilds) the current stage
function buildStage() {
  [buildStage1, buildStage2, buildStage3][stage - 1](); 
}

// Overlays a black layer with adjustable opacity
function dim(alpha) {
  if (alpha <= 0) return; // skip drawing if fully transparent
  drawingContext.save();
  drawingContext.globalAlpha = Math.min(1, alpha);
  drawingContext.fillStyle = black;
  drawingContext.fillRect(0, 0, width, height); 
  drawingContext.restore();
}

// Fades in when a stage starts, and out when Refresh is clicked
function drawFade() {
  let a = 1 - ease((millis() - stageStart) / (fade.show * 1000)); 
  if (leaveAt) {
    // After Refresh is clicked: fade out, then fade back in
    const k = (millis() - leaveAt) / (fade.hide * 1000);
    a = Math.max(a, ease(k));
    if (k >= 1) {
      goStage(stage); // rebuild the current stage
      a = 1;
    }
  }
  dim(a);
}

// ============================ 6. BUTTONS + SOUND ============================
// Creates the "Sound | Refresh" button bar as HTML on top of the canvas
function makeButtons() {
  menu = document.createElement("div"); // HTML container for the buttons
  // Styling
  menu.style.cssText = `position:fixed;z-index:10;display:flex;align-items:center;white-space:nowrap;transform:translateY(-50%);background:${cream};border:0;border-radius:999px`;
  // Helper function to create a button
  const add = (name, onClick) => {
    const b = document.createElement("button");
    b.textContent = name; // button text
    b.style.cssText = `background:none;border:0;padding:0;margin:0;font:inherit;line-height:1.2;cursor:pointer;color:${navy};transition:color .4s`;
    b.onmouseenter = () => (b.style.color = orange); 
    b.onmouseleave = () => (b.style.color = navy); 
    b.onclick = () => onClick(b); 
    menu.appendChild(b); 
  };
  add(label.on, (b) => {
    soundOn = !soundOn; 
    music.muted = !soundOn;
    b.textContent = soundOn ? label.on : label.off;
  });
  const divider = document.createElement("span"); 
  divider.style.cssText = `width:1px;height:1em;background:${cream};opacity:.5`;
  menu.appendChild(divider);
  add(label.refresh, () => {
    if (ready && !leaveAt) leaveAt = millis(); 
  });
  document.body.appendChild(menu); 
  placeButtons();
}

// Lines the bar's right edge up with the heatmap's right edge, scaling with the screen
function placeButtons() {
  const f = scaleFit();
  const edge = (width - board.width * f) / 2 + (hm.x + hm.w - 1) * f; // x position of the heatmap's right edge
  menu.style.right = width - edge + "px";
  menu.style.top = Math.max(15, 25 * f) + "px"; // vertical position of the bar's centre
  menu.style.gap = Math.max(10, 14 * f) + "px"; // gap between the buttons and divider
  menu.style.padding = `${Math.max(3, 7 * f)}px ${Math.max(10, 18 * f)}px`;
  menu.style.font = fontOf(Math.max(12, 16 * f), 500);
}

// Starts the background music
function startMusic() {
  if (music.paused) music.play().catch(() => {}); // ignore the error if the browser blocks it
}

// Plays a sound effect (unless muted, or it has only just played)
function playSound(name, vol) {
  if (!soundOn || millis() - (lastPlayed[name] ?? -999) < soundGap) return;
  lastPlayed[name] = millis();
  const a = audio[name].cloneNode(); // a copy, so the same sound can overlap itself
  a.volume = clamp(vol);
  a.play().catch(() => {});
}

// ============================ 7. LOADING FILES ============================
// Loads the shared display and body fonts before measuring canvas text.
function addFont() {
  const add = (rel, href) => {
    const link = Object.assign(document.createElement("link"), { rel, href });
    document.head.appendChild(link);
    return link;
  };
  add("preconnect", "https://use.typekit.net");
  const css = add("stylesheet", fontLink);
  const done = () => (fontReady = true);
  const loadFonts = () =>
    Promise.all(
      [
        ...[400, 500, 700].map((w) => document.fonts.load(`${w} 20px "${fontName}"`, "abc ậệữđ")),
        document.fonts.load(`400 20px "${bodyFontName}"`, "abc ậệữđ"),
      ]
    ).then(done, done);
  css.onload = loadFonts;
  css.onerror = loadFonts; // vẫn chờ font nội bộ khi Adobe Fonts không tải được
}

// Loads one image; reports the file name if it fails
function loadImg(src, name = src) {
  return new Promise((ok, no) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => ok(img);
    img.onerror = () => no(name); 
    img.src = src; 
  });
}

// Loads an SVG at high resolution (async/await = wait for loading to finish before moving on)
async function loadSvg(path) {
  const res = await fetch(path); 
  if (!res.ok) throw path; // report the file if it's missing
  const blob = new Blob([hiRes(await res.text())], { type: "image/svg+xml" }); // wrap it up as a temporary file
  return loadImg(URL.createObjectURL(blob), path);
}

// Resizes the SVG so that its longest side is 2000
function hiRes(txt) {
  const svg = new DOMParser().parseFromString(txt, "image/svg+xml")
    .documentElement; 
  let vb = (svg.getAttribute("viewBox") || "")
    .trim()
    .split(/[\s,]+/)
    .map(Number);
  if (vb.length !== 4) {
    // Create a viewBox if one is missing
    vb = [
      0,
      0,
      parseFloat(svg.getAttribute("width")) || 1000,
      parseFloat(svg.getAttribute("height")) || 1000,
    ];
    svg.setAttribute("viewBox", vb.join(" "));
  }
  const k = 2000 / Math.max(vb[2], vb[3]); // scaling factor
  svg.setAttribute("width", vb[2] * k);
  svg.setAttribute("height", vb[3] * k);
  return new XMLSerializer().serializeToString(svg); // turn it back into text
}

// Loads everything once, then prepares the images for each stage
async function loadAll() {
  try {
    const [binImg, bbwImg, ...list] = await Promise.all([
      loadSvg(bin),
      loadImg(bbw),
      ...trash.map(loadSvg),
    ]);
    binPic = trimPic(binImg, paint.bin); 
    onePics = list.map((img) => trimPic(img, paint.trash)); // stage 1 images
    twoPics = list.slice(0, 6).map(measurePic); // stage 2 uses the first 6 images
    threePics = list.map(raster); // stage 3 images
    paper = makePaper(bbwImg);
    ready = true;
  } catch (e) {
    error = "Không mở được file: " + e; // show an error message instead of "Loading"
  }
}

// ============================ 8. TEXTURE + HEATMAP ============================
// Turns the background photo into a grey "paper grain" texture:
// subtracting a blurred copy leaves only the fine detail, which is then boosted
function makePaper(img) {
  const k = Math.min(
    1,
    paperLook.max / Math.max(img.naturalWidth, img.naturalHeight)
  ); // shrink it if it's too big
  const w = Math.floor(img.naturalWidth * k),
    h = Math.floor(img.naturalHeight * k);
  try {
    const clear = drawnCanvas(img, w, h); 
    let small = clear;
    for (let i = 0; i < 4; i++)
      small = drawnCanvas(small, small.width / 2, small.height / 2); 
    const g = clear.getContext("2d");
    const A = g.getImageData(0, 0, w, h),
      D = A.data; 
    const B = drawnCanvas(small, w, h).getContext("2d").getImageData(0, 0, w, h)
      .data; 
    const lum = (p, i) => p[i] * 0.3 + p[i + 1] * 0.59 + p[i + 2] * 0.11; // brightness
    const diff = new Float32Array(w * h);
    for (let i = 0; i < diff.length; i++) {
      diff[i] = lum(D, i * 4) - lum(B, i * 4); 
      sum += diff[i] * diff[i];
    }
    const gain = (50 / (Math.sqrt(sum / diff.length) || 1)) * paperLook.gain; 
    for (let i = 0; i < diff.length; i++) {
      D[i * 4] = D[i * 4 + 1] = D[i * 4 + 2] = 128 + diff[i] * gain; 
      D[i * 4 + 3] = 255;
    }
    g.putImageData(A, 0, 0);
    return clear;
  } catch (e) {
    // Fallback if processing fails: use the original photo, more faintly
    paperBlend = "source-over";
    paperLook.heat = paperLook.dark = 0.25;
    return img;
  }
}

// Draws the texture so it covers the whole area (like CSS "cover")
function drawPaper(x, y, w, h, alpha) {
  const k = Math.max(w / paper.width, h / paper.height);
  drawingContext.save();
  drawingContext.globalAlpha = alpha;
  drawingContext.globalCompositeOperation = paperBlend; // Hard Light blending mode
  drawingContext.drawImage(
    paper,
    (paper.width - w / k) / 2,
    (paper.height - h / k) / 2,
    w / k,
    h / k,
    x,
    y,
    w,
    h
  );
  drawingContext.restore();
}

// Gets the colour at position `v` along a gradient
function ramp(stops, v) {
  let i = 1;
  while (i < stops.length - 1 && v > stops[i][0]) i++; // find the segment containing v
  const a = stops[i - 1],
    b = stops[i];
  const k = clamp((v - a[0]) / (b[0] - a[0])); 
  return buildArray(3, (j) => a[j + 1] + (b[j + 1] - a[j + 1]) * k); 
}

// Flowing heatmap: 1 pixel = 1 cell, then scaled up with a grid on top (hot = hotspot data)
function drawFlow(x, y, cols, rows, cell, hot) {
  if (flowArt.width !== cols || flowArt.height !== rows)
    Object.assign(flowArt, { width: cols, height: rows });
  const fg = flowArt.getContext("2d");
  const img = fg.createImageData(cols, rows);
  const t = (millis() / 1000) * flow.speed; // drives the colour movement over time
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const nx = c / board.cols,
        ny = r / board.rows,
        i = (r * cols + c) * 4; // i = pixel position
      const w = noise(nx * 1.2 + 7, ny * 1.2, t * 0.5); // warps the main noise
      const n = noise(
        nx * flow.scale + w * 1.5,
        ny * flow.scale * 0.6 - t,
        t * 0.6
      ); // main noise
      let col = ramp(flowStops, clamp((n - 0.2) / 0.36) * 0.72); // turn the value into a colour
      const a = hot ? hot[i + 3] / 255 : 0; // how hot this cell is
      if (a > 0.02) {
        const h = clamp(
          (a - 0.03) / 0.8 + (noise(c * 0.3, r * 0.3, t * 3) - 0.375) * 0.15
        ); // adds a slight flicker
        const k = ease(h / 0.25),
          hc = ramp(hotStops, h);
        col = col.map((v, j) => v + (hc[j] - v) * k); // blend towards a warmer colour
      }
      img.data.set([...col, 255], i);
    }
  }
  fg.putImageData(img, 0, 0);
  const g = drawingContext,
    gridW = cell / board.cell; // grid line thickness
  g.save();
  g.imageSmoothingEnabled = false; // keep the cells crisp and square when scaling up
  g.drawImage(flowArt, x, y, cols * cell, rows * cell);
  g.fillStyle = black;
  for (let c = 1; c <= cols; c++)
    g.fillRect(x + c * cell - gridW, y, gridW, rows * cell); // vertical lines
  for (let r = 1; r <= rows; r++)
    g.fillRect(x, y + r * cell - gridW, cols * cell, gridW); // horizontal lines
  g.restore();
}

// ============================ 9. TEXT FOR STAGES 1 & 2 ============================
// Font size that lets the longest sentence fit within 90% of the screen width
function wordSize() {
  const base = Math.min(width, height) * typing.size;
  return (
    base *
    Math.min(
      1,
      (width * 0.9) / widest([...context.stage1, ...context.stage2], base)
    )
  );
}

// Types out a sentence one character at a time, centred at the top (ms = time spent typing)
function drawTop(str, ms, alpha, blend) {
  const g = drawingContext,
    size = wordSize();
  str = str.normalize("NFC");
  g.save();
  Object.assign(g, {
    font: fontOf(size),
    textAlign: "left",
    textBaseline: "top",
    globalAlpha: alpha,
    globalCompositeOperation: blend,
  });
  if (blend === "source-over")
    Object.assign(g, { shadowColor: black, shadowBlur: 8 }); // text shadow
  g.fillStyle = cream;
  // slice shows only what's been typed; x is based on the full sentence so the text doesn't shift
  g.fillText(
    str.slice(0, letters(ms)),
    width / 2 - g.measureText(str).width / 2,
    height * typing.top
  );
  g.restore();
}

// ============================ 10. STAGE 1 ============================
// Sorting stage: drag the trash into the bin, then double-click the bin to continue

// One draggable piece of trash
class WasteItem {
  constructor(kind, pic) {
    this.kind = kind; // category 0–3
    this.pic = onePics[pic]; 
    this.angle = radians(random(-spread.tilt, spread.tilt)); // random tilt
    this.gone = false; // true once it's in the bin
    this.moved = false; // true once dragged (reveals the info card)
  }

  // Scales the item to the target size s
  resize(s) {
    const a = this.pic;
    const k = Math.min(
      s / Math.sqrt(a.width * a.height),
      (s * 1.5) / Math.max(a.width, a.height)
    );
    this.w = a.width * k;
    this.h = a.height * k;
    const r = radians(spread.tilt),
      q = abs(this.angle);
    this.pw = this.w * cos(r) + this.h * sin(r); // space reserved for the maximum tilt
    this.ph = this.w * sin(r) + this.h * cos(r);
    this.bw = this.w * cos(q) + this.h * sin(q); // bounding box at its actual tilt
    this.bh = this.w * sin(q) + this.h * cos(q);
  }
  // Finds an empty spot that doesn't overlap anything already placed
  place(used) {
    const m = spread.margin,
      gap = spread.gap;
    const maxX = width - this.pw - m,
      maxY = height - this.ph - m;
    if (maxX < m || maxY < m) return false; 
    const pick = (hi) => (random() < 0.35 ? random([m, hi]) : random(m, hi)); // favours the screen edges
    for (let n = 0; n < 60; n++) {
      // up to 60 attempts
      const x = pick(maxX),
        y = pick(maxY);
      const overlap = used.some(
        (b) =>
          x < b.x + b.w + gap &&
          x + this.pw + gap > b.x &&
          y < b.y + b.h + gap &&
          y + this.ph + gap > b.y
      );
      if (overlap) continue; // overlapping, so try another spot
      used.push({ x, y, w: this.pw, h: this.ph }); 
      this.x = this.hx = x + this.pw / 2; // current position = home position
      this.y = this.hy = y + this.ph / 2;
      return true;
    }
    return false;
  }
  // Is the mouse over this item?
  over() {
    const dx = mouseX - this.x,
      dy = mouseY - this.y;
    const c = cos(-this.angle),
      s = sin(-this.angle);
    return (
      abs(dx * c - dy * s) < this.w / 2 && abs(dx * s + dy * c) < this.h / 2
    );
  }
}

// One puff of smoke rising out of the bin
class Puff {
  constructor(b) {
    this.x = width / 2 + random(-b.w * 0.4, b.w * 0.4); // around the bin opening
    this.y = b.y + random(-10, 30);
    this.vx = random(-1.2, 1.2); // horizontal speed
    this.vy = -random(0.4, 1.2) * smoke.speed; // negative = moves upwards
    this.r = random(40, 100); // diameter
    this.life = random(120, 200); // also used as its opacity
  }
  move() {
    this.x += this.vx;
    this.y += this.vy;
    this.r += 1; // expand
    this.life -= smoke.fade; 
  }
  show(c) {
    c.setAlpha(this.life); 
    fill(c);
    circle(this.x, this.y, this.r);
  }
}

// Picks 5 items: one from each of the 4 categories + 1 random category, with no repeated images
function pickTrash() {
  const kinds = [
    ...buildArray(info.length, (i) => i),
    floor(random(info.length)),
  ];
  const used = []; 
  return kinds.map((kind) => {
    const pic = random(info[kind].pics.filter((i) => !used.includes(i))); 
    used.push(pic);
    return { kind, pic };
  });
}

// Sets up (or resets) stage 1
function buildStage1() {
  puffs = []; // clear the smoke
  picked = null;
  zoomStart = 0;
  shakeStart = -99999; 
  note = "";
  waste = wastePick.map(({ kind, pic }) => new WasteItem(kind, pic)); // create the 5 items
  placeTrash();
  for (const t of waste) t.sprite = spinSprite(t.pic, t.w, t.h, t.angle); // pre-rotated images
  const b = binBox();
  binSprite = spinSprite(binPic, b.w, b.h, 0);
}

// Draws one frame of stage 1
function drawStage1() {
  const cell = board.cell * scaleFit(); // heatmap cell size
  drawFlow(0, 0, Math.ceil(width / cell), Math.ceil(height / cell), cell); // background
  drawPaper(0, 0, width, height, paperLook.heat);
  const z = zoomStart ? clamp((millis() - zoomStart) / (zoom.time * 1000)) : 0; // zoom progress, 0–1
  if (shown()) {
    const left = waste.filter((t) => !t.gone).length; 
    setNote(context.stage1[left === waste.length ? 0 : left ? 1 : 2]); // pick the right sentence
    drawTop(note, millis() - noteStart, 1 - ease(z * 2.5), "source-over");
  }
  push();
  if (zoomStart) applyZoom(ease(z));
  for (const t of waste) if (t.moved) stamp(t.card, t.hx, t.hy); // the info card stays where the item started
  drawBin();
  for (const t of waste) if (!t.gone) stamp(t.sprite, t.x, t.y);
  drawSmoke();
  pop();
  cursorStage1();
  if (!zoomStart) return;
  dim(ease((z - 0.55) / 0.45)); // fade to black at the end of the zoom
  if (z >= 1) goStage(2);
}

// Gradually zooms into the centre of the bin
function applyZoom(e) {
  const b = binBox(),
    mid = b.y + b.h / 2;
  translate(width / 2, lerp(mid, height / 2, e)); // move the bin's centre to the middle of the screen
  scale(lerp(1, zoom.scale, e));
  translate(-width / 2, -mid);
}

// Crops the transparent margins around an image (and recolours it if needed)
function trimPic(img, color) {
  const iw = img.naturalWidth || 1000,
    ih = img.naturalHeight || 1000;
  const k = 800 / Math.max(iw, ih); 
  const full = drawnCanvas(img, iw * k, ih * k);
  const sm = newCanvas(full.width / 4, full.height / 4); // small copy, quicker to scan
  const sg = reader(sm);
  sg.drawImage(full, 0, 0, sm.width, sm.height);
  const a = sg.getImageData(0, 0, sm.width, sm.height).data;
  let x0 = sm.width,
    y0 = sm.height,
    x1 = 0,
    y1 = 0; 
  for (let i = 3; i < a.length; i += 4) {
    // only the alpha channel matters here
    if (a[i] <= 10) continue; 
    const x = (i >> 2) % sm.width,
      y = Math.floor((i >> 2) / sm.width); // >>2 = divide by 4
    x0 = Math.min(x0, x);
    x1 = Math.max(x1, x);
    y0 = Math.min(y0, y);
    y1 = Math.max(y1, y);
  }
  const fx = full.width / sm.width,
    fy = full.height / sm.height;
  const art = newCanvas((x1 - x0 + 1) * fx, (y1 - y0 + 1) * fy);
  const g = art.getContext("2d");
  g.drawImage(
    full,
    x0 * fx,
    y0 * fy,
    art.width,
    art.height,
    0,
    0,
    art.width,
    art.height
  ); // crop
  if (color) {
    g.globalCompositeOperation = "source-in"; 
    g.fillStyle = color;
    g.fillRect(0, 0, art.width, art.height);
  }
  return art;
}

// Finds the largest trash size that still fits on screen
function placeTrash() {
  const key = width + "x" + height,
    first = key !== sizeKey; 
  if (first) {
    sizeKey = key;
    stdSize = height * spread.size;
  }
  while (stdSize > 20 && !layout(stdSize)) stdSize *= 0.93; // shrink until it fits
  if (first) {
    stdSize *= 0.94; // leave a little breathing room
    while (stdSize > 20 && !layout(stdSize)) stdSize *= 0.93;
  }
}

// Tries to place every item at size s without overlaps (up to 40 attempts)
function layout(s) {
  for (const t of waste) t.resize(s);
  const order = [...waste].sort((a, b) => b.pw * b.ph - a.pw * a.ph); // biggest items go first
  const fixed = [noteBox(), binBox(), menuBox()]; // areas the trash mustn't cover
  for (let n = 0; n < 40; n++) {
    const used = [...fixed];
    if (order.every((t) => t.place(used))) return true; 
  }
  return false;
}

// Draws an image rotated by angle a onto its own canvas
function spinSprite(src, w, h, a) {
  const d = pixelDensity();
  const c = newCanvas(
    (w * cos(abs(a)) + h * sin(abs(a))) * d,
    (w * sin(abs(a)) + h * cos(abs(a))) * d
  );
  const g = c.getContext("2d");
  g.translate(c.width / 2, c.height / 2); 
  g.rotate(a); // rotate
  g.drawImage(src, (-w * d) / 2, (-h * d) / 2, w * d, h * d);
  return c;
}

// Pastes a sprite centred at (x, y), snapped to whole pixels to keep it sharp
function stamp(c, x, y) {
  const d = pixelDensity(),
    w = c.width / d,
    h = c.height / d;
  drawingContext.drawImage(
    c,
    Math.round((x - w / 2) * d) / d,
    Math.round((y - h / 2) * d) / d,
    w,
    h
  );
}

// ----- Silhouette + info card -----
// Creates a solid silhouette of the item and measures the writable space row by row
function silhouette(c) {
  const k = 140 / Math.max(c.width, c.height);
  const small = newCanvas(c.width * k, c.height * k); 
  const sg = reader(small);
  sg.drawImage(c, 0, 0, small.width, small.height);
  const mw = small.width,
    mh = small.height;
  const px = sg.getImageData(0, 0, mw, mh);
  const out = new Uint8Array(mw * mh),
    stack = []; // out = marks the pixels outside the shape
  // Marks a see-through pixel as "outside" and queues it up
  const visit = (i) => {
    if (out[i] || px.data[i * 4 + 3] > 40) return; 
    out[i] = 1;
    stack.push(i);
  };
  // Flood fill inwards from all four edges
  for (let x = 0; x < mw; x++) {
    visit(x); // top edge
    visit((mh - 1) * mw + x); // bottom edge
  }
  for (let y = 0; y < mh; y++) {
    visit(y * mw); // left edge
    visit(y * mw + mw - 1); // right edge
  }
  while (stack.length) {
    const i = stack.pop(),
      x = i % mw; // take a pixel and check its 4 neighbours
    if (x > 0) visit(i - 1);
    if (x < mw - 1) visit(i + 1);
    if (i >= mw) visit(i - mw);
    if (i < mw * (mh - 1)) visit(i + mw);
  }
  const m = { left: [], right: [], mh }; // left/right edges of the writable area
  let sumY = 0,
    count = 0;
  for (let y = 0; y < mh; y++) {
    let best = 0,
      end = 0,
      len = 0; // longest unbroken run in this row
    for (let x = 0; x < mw; x++) {
      const i = y * mw + x;
      const solid =
        !out[i] && [-2, 2, -2 * mw, 2 * mw].every((d) => out[i + d] === 0); // pull the edge in by 2px
      px.data[i * 4 + 3] = solid ? 255 : 0;
      if (out[i]) {
        len = 0; // the run is broken
        continue;
      }
      if (++len > best) {
        best = len;
        end = x + 1;
      }
      sumY += y;
      count++;
    }
    m.left.push((end - best) / mw); 
    m.right.push(end / mw);
  }
  m.cy = sumY / count / mh; // vertical centre of mass
  sg.putImageData(px, 0, 0);
  return { small, m };
}

// Creates a cream-coloured card shaped like the item, with its info written inside
function buildCard(t) {
  const c = spinSprite(t.pic, t.w, t.h, t.angle),
    g = c.getContext("2d");
  const { small, m } = silhouette(c);
  const d = pixelDensity();
  g.setTransform(1, 0, 0, 1, 0, 0); 
  g.drawImage(c, 0, 0); // layer it twice to make it more solid
  g.drawImage(c, 0, 0);
  g.drawImage(small, 0, 0, c.width, c.height); // fill in any holes
  g.globalCompositeOperation = "source-in"; // colour in the shape
  g.fillStyle = card.fill;
  g.fillRect(0, 0, c.width, c.height);
  g.globalCompositeOperation = "source-atop"; // keep the text inside the shape
  g.setTransform(d, 0, 0, d, 0, 0); // match the screen resolution
  const rows = fitInfo(g, t, m); // lines of text
  g.textAlign = "center";
  g.textBaseline = "middle";
  for (const r of rows) {
    g.fillStyle = r.color;
    if (r.rule) g.fillRect(r.x - card.size, r.y, card.size * 2, 1.5);
    // divider line
    else {
      g.font = r.font;
      g.fillText(r.str, r.x, r.y);
    }
  }
  return c;
}

// Text blocks on the card: [text, size multiplier, weight, colour, divider above?]
function infoBlocks(i) {
  const d = info[i];
  return [
    [d.title, 1.15, 700, card.title],
    [d.composition, 1, 700, card.ink],
    [d.summary, 0.85, 400, card.ink],
    [d.total, 1.9, 700, card.ink],
    [d.unit, 0.8, 500, card.ink],
    [d.fact, 0.85, 400, card.ink, true],
    [d.note, 0.8, 400, card.ink],
    ...(d.footnote ? [[d.footnote, 0.65, 400, card.ink]] : []), // only added if there is one
  ];
}

// Measures a word at size 100 and remembers it, so each word is only measured once
function textW(g, word, weight) {
  const key = weight + word;
  if (wordW[key] === undefined) {
    g.font = fontOf(100, weight);
    wordW[key] = g.measureText(word).width;
  }
  return wordW[key];
}

// Tries font sizes from large to small and keeps the neatest, best-centred layout
function fitInfo(g, t, m) {
  for (let s = card.size; s >= 5; s--) {
    let best = null,
      bestScore = Infinity;
    for (let top = 0; top < t.bh; top += s) {
      // try different starting heights
      const rows = layoutInfo(g, t, m, s, top);
      if (!rows) continue; // doesn't fit
      const mid = (rows[0].y + rows[rows.length - 1].y) / 2;
      const score = rows.length * s + Math.abs(mid - m.cy * t.bh); // the lower the score, the better
      if (score < bestScore) {
        best = rows;
        bestScore = score;
      }
    }
    if (best) return best;
  }
  return [];
}

// Wraps the text to follow the item's shape, starting at height y with font size s
function layoutInfo(g, t, m, s, y) {
  const rows = [],
    pad = card.padding;
  for (const [str, size, weight, color, rule] of infoBlocks(t.kind)) {
    const fs = s * size,
      lh = fs * 1.3; // font size, line height
    const space = (textW(g, " ", weight) * fs) / 100; // width of a space
    if (rule && rows.length) {
      rows.push({
        rule: true,
        color: card.title,
        x: rows[rows.length - 1].x,
        y: y + s * 0.5,
      });
      y += s * 1.1;
    }
    const words = str.normalize("NFC").split(" "); // split into words
    let k = 0;
    while (k < words.length) {
      if (y + lh > t.bh) return null; // out of room
      const y0 = Math.floor(((y - pad / 2) / t.bh) * m.mh); // first pixel row of this line
      const y1 = Math.ceil(((y + lh + pad / 2) / t.bh) * m.mh); // last row
      let l = 0,
        r = y0 < 0 || y1 > m.mh ? 0 : 1;
      for (let j = y0; r && j < y1; j++) {
        l = Math.max(l, m.left[j]); // the width all these rows share
        r = Math.min(r, m.right[j]);
      }
      const maxW = (r - l) * t.bw - pad * 2; // width available for text
      let line = "",
        w = 0;
      while (k < words.length) {
        const next =
          w + (line ? space : 0) + (textW(g, words[k], weight) * fs) / 100;
        if (next > maxW) break; // line is full
        line += (line ? " " : "") + words[k++];
        w = next;
      }
      if (line)
        rows.push({
          str: line,
          color,
          x: ((l + r) / 2) * t.bw,
          y: y + lh / 2,
          font: fontOf(fs, weight),
        });
      else if (rows.length) return null; // would leave a gap mid-text, so reject this layout
      y += lh;
    }
  }
  return rows;
}

// ----- Screen areas (bounding boxes) -----
// Where the bin sits on screen
function binBox() {
  let h = height * binSize.height,
    w = (h * binPic.width) / binPic.height;
  if (w > width * binSize.width) {
    // too wide, so size it by width instead
    w = width * binSize.width;
    h = (w * binPic.height) / binPic.width;
  }
  return { x: (width - w) / 2, y: height - h, w, h }; // centred, sitting on the bottom edge
}

// Space taken up by the instruction text
function noteBox() {
  const size = wordSize(),
    w = widest(context.stage1, size);
  return { x: (width - w) / 2, y: height * typing.top, w, h: size * 1.4 };
}

// Space taken up by the button bar
function menuBox() {
  const r = menu.getBoundingClientRect(); // where the bar is on screen
  return { x: r.x, y: r.y, w: r.width, h: r.height };
}

// Is the mouse inside box b?
function inside(b) {
  return (
    mouseX > b.x && mouseX < b.x + b.w && mouseY > b.y && mouseY < b.y + b.h
  );
}

// Can the player zoom into the bin yet?
function canZoom() {
  return !zoom.whenDone || waste.every((t) => t.gone); // only once everything is cleared
}

// ----- Bin + smoke -----
function drawBin() {
  const b = binBox();
  const p = (millis() - shakeStart) / shake.time; // shake progress
  push();
  translate(width / 2, height); // pivot around the bottom of the bin
  rotate(p < 1 ? sin(p * TWO_PI * 5) * shake.angle * (1 - p) : 0); // 5 wobbles that die down
  drawingContext.drawImage(
    zoomStart ? binPic : binSprite,
    -b.w / 2,
    -b.h,
    b.w,
    b.h
  );
  pop();
}

function drawSmoke() {
  const c = color(smoke.fill);
  for (let i = puffs.length - 1; i >= 0; i--) {
    // loop backwards so removing puffs doesn't skip any
    puffs[i].move();
    if (puffs[i].life <= 0) puffs.splice(i, 1);
    // remove it once its life runs out
    else puffs[i].show(c);
  }
}

// ----- Mouse handling for stage 1 -----
// Changes the cursor depending on what's underneath it
function cursorStage1() {
  let c = "default";
  if (!zoomStart) {
    if (picked) c = "grabbing";
    // holding an item
    else if (waste.some((t) => !t.gone && t.over())) c = "grab";
    // hovering over trash
    else if (canZoom() && inside(binBox())) c = "pointer"; // hovering over the bin
  }
  cursor(c);
}

// Picks up an item
function pressStage1() {
  if (zoomStart) return;
  for (let i = waste.length - 1; i >= 0; i--) {
    // check the topmost item first
    const t = waste[i];
    if (t.gone || !t.over()) continue;
    picked = t;
    grabX = t.x - mouseX; // offset, so the item doesn't jump
    grabY = t.y - mouseY;
    pressX = mouseX;
    pressY = mouseY;
    waste.splice(i, 1); // bring it to the front
    waste.push(t);
    playSound("popup", volume.grab);
    break;
  }
}

// Moves the held item with the mouse
function dragStage1() {
  const t = picked;
  if (!t) return;
  if (!t.moved && dist(mouseX, mouseY, pressX, pressY) > 4) {
    // reveal the card after dragging more than 4px
    t.card = buildCard(t);
    t.moved = true;
  }
  t.x = constrain(mouseX + grabX, t.bw / 2, width - t.bw / 2); // keep it on screen
  t.y = constrain(mouseY + grabY, t.bh / 2, height - t.bh / 2);
}

// Drops the item, binning it if it's over the bin
function releaseStage1() {
  if (picked && picked.moved && inside(binBox())) {
    picked.gone = true; // into the bin
    shakeStart = millis(); // shake the bin
    const b = binBox();
    puffs.push(...buildArray(smoke.count, () => new Puff(b))); // puff of smoke
    playSound("dropping", volume.bin);
  }
  picked = null; // let go
}

// ============================ 11. STAGE 2 ============================
// Overflow stage: waste piles up inside a growing bag until it explodes

// Blueprint for one object popping up inside the bag (a picture or a shape)
class Bubble {
  constructor(n) {
    this.a = random(-0.7, 0.7); // angle
    this.k = this.s = 0; // collision scale, display scale
    const pts = n % 2 === 0 ? this.picture((n / 2) % 6) : this.geometry(); // alternate pictures and shapes
    const c = Math.cos(this.a),
      s = Math.sin(this.a);
    const turned = pts.map(([x, y]) => [x * c - y * s, x * s + y * c]); // rotate the outline points
    // How far it reaches in each of the 96 directions
    this.ext = DIRS.map(([dx, dy]) =>
      Math.max(...turned.map(([x, y]) => x * dx + y * dy))
    );
    this.rad = Math.max(...this.ext); // bounding radius
  }
  // Sets up a picture and returns its outline
  picture(i) {
    const p = twoPics[i];
    const size = unit * random(popup.imageMin, popup.imageMax);
    const long = Math.max(p.w, p.h);
    this.img = sprites[i];
    this.w = (size * p.w) / long;
    this.h = (size * p.h) / long;
    return p.pts.map(([x, y]) => [x * size, y * size]); // the picture's outline
  }
  // Makes a random circle, square, triangle or pill and returns its outline
  geometry() {
    const d = unit * random(popup.shapeMin, popup.shapeMax);
    this.shape = random(["circle", "square", "triangle", "pill"]);
    this.color = random(popup.colors);
    this.w = this.h = d;
    if (this.shape === "circle")
      return DIRS.map(([x, y]) => [(x * d) / 2, (y * d) / 2]);
    if (this.shape === "square")
      return [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].map(([x, y]) => [(x * d) / 2, (y * d) / 2]);
    if (this.shape === "triangle") {
      const R = d * 0.62;
      return [
        [0, -R],
        [R * 0.866, R / 2],
        [-R * 0.866, R / 2],
      ];
    }
    // Anything else is a pill = two half circles
    this.h = d * 0.6;
    this.w = this.h * 2.5;
    const e = (this.w - this.h) / 2,
      r = this.h / 2;
    return DIRS.flatMap(([x, y]) => [
      [x * r - e, y * r],
      [x * r + e, y * r],
    ]);
  }
  // Distance from the centre to the edge in direction j
  edge(j) {
    return this.ext[j % ND] * this.k;
  }
  // Stops the object from leaving the screen
  keepInside() {
    this.x = constrain(this.x, this.edge(ND / 2), width - this.edge(0)); // left, right
    this.y = constrain(
      this.y,
      this.edge((ND * 3) / 4),
      height - this.edge(ND / 4)
    ); // top, bottom
  }
  // Creates a fragment: a smaller copy that keeps all the class methods
  shard(f) {
    const s = Object.assign(Object.create(Bubble.prototype), this);
    s.w *= f;
    s.h *= f;
    return s;
  }
  show() {
    const { w, h } = this;
    push();
    translate(this.x, this.y);
    rotate(this.a);
    scale(this.s); // bouncy pop-in
    if (this.img) drawingContext.drawImage(this.img, -w / 2, -h / 2, w, h);
    else {
      fill(this.color);
      rectMode(CENTER); // draw rectangles from their centre
      const R = w * 0.62;
      if (this.shape === "circle") circle(0, 0, w);
      else if (this.shape === "triangle")
        triangle(0, -R, R * 0.866, R / 2, -R * 0.866, R / 2);
      else rect(0, 0, w, h, this.shape === "pill" ? h / 2 : 0); // last number = corner radius
    }
    pop();
  }
}

// Sets up (or resets) stage 2
function buildStage2() {
  unit = Math.min(width, height); // size unit based on the screen
  cx = width / 2;
  cy = height / 2;
  blobs = [];
  bagR = buildArray(ND, () => 0); // the bag starts with a radius of 0
  state = "grow"; // growing
  lastSpawn = 0;
  prepare(); // get the ring and sprites ready
}

// Sequence: ring fades in → pop-ups + text → explosion → fade to black → stage 3
function drawStage2() {
  const dt = Math.min(deltaTime, 50) / 1000; // seconds since the last frame
  ringAngle += ring.speed * dt; // spin the ring
  cursor(ARROW);
  drawPaper(0, 0, width, height, paperLook.dark);
  if (state === "grow") {
    drawRing(0);
    if (shown()) grow();
  } else if (state === "boom") drawBoom(dt);
  if (shown()) drawIntro();
  if (state === "gone") {
    // Everything has disappeared → fade to black → move on to stage 3
    const k = (millis() - boomTime - boom.time * 1000) / (fade.hide * 1000);
    dim(ease(k));
    if (k >= 1) goStage(3);
  }
}

// Measures the visible part of an image (ignoring transparent areas)
function measurePic(im) {
  const ar = im.naturalWidth / im.naturalHeight || 1; // width-to-height ratio
  const W = Math.round(ar >= 1 ? 600 : 600 * ar);
  const H = Math.round(ar >= 1 ? 600 / ar : 600);
  const g = reader(newCanvas(W, H));
  g.drawImage(im, 0, 0, W, H);
  const d = g.getImageData(0, 0, W, H).data;
  const rows = []; // [y, left edge, right edge]
  let x0 = W,
    x1 = 0;
  for (let y = 0; y < H; y++) {
    let lo = -1,
      hi = -1;
    for (let x = 0; x < W; x++) {
      if (d[(y * W + x) * 4 + 3] <= 20) continue; // transparent
      if (lo < 0) lo = x;
      hi = x + 1;
    }
    if (lo < 0) continue; // empty row
    rows.push([y, lo, hi]);
    x0 = Math.min(x0, lo);
    x1 = Math.max(x1, hi);
  }
  const y0 = rows[0][0];
  const w = x1 - x0,
    h = rows[rows.length - 1][0] + 1 - y0;
  const long = Math.max(w, h);
  const shifted = rows.map(([y, lo, hi]) => [y - y0, lo - x0, hi - x0]); // shift so they start at 0
  // Sample outline points (every 3rd row) and scale them around the centre
  const pts = shifted
    .filter((_, i) => i % 3 === 0 || i === shifted.length - 1)
    .flatMap(([y, lo, hi]) =>
      [lo, hi].map((x) => [(x - w / 2) / long, (y - h / 2) / long])
    );
  return {
    im,
    w,
    h,
    fx: x0 / W, // visible area, as fractions of the full image
    fy: y0 / H,
    fw: w / W,
    fh: h / H,
    rows: shifted,
    pts,
  };
}

// Pre-draws the SVG at its on-screen size so it doesn't look blurry
function cropSprite(p, w, h, extra) {
  const d = pixelDensity() * extra;
  const c = document.createElement("canvas");
  c.width = Math.ceil(w * d);
  c.height = Math.ceil(h * d);
  const g = c.getContext("2d");
  g.imageSmoothingQuality = "high";
  const fullW = c.width / p.fw,
    fullH = c.height / p.fh;
  g.drawImage(p.im, -p.fx * fullW, -p.fy * fullH, fullW, fullH); // offset to cut off the empty border
  return c;
}

// Chooses the ring image: all 6 get a turn before the list starts again
function pickRingIndex() {
  let queue = [],
    last = null;
  try {
    queue = JSON.parse(localStorage.getItem("ringQueue")) || []; // read what the browser remembers
    last = localStorage.getItem("ringLast");
  } catch (e) {}
  if (!queue.length) {
    queue = shuffle(buildArray(6, (i) => i)); // shuffle 0–5
    if (String(queue[0]) === last) queue.push(queue.shift()); // don't repeat last time's image
  }
  const pick = queue.shift(); // take the first one
  try {
    localStorage.setItem("ringQueue", JSON.stringify(queue)); // save for next time
    localStorage.setItem("ringLast", pick);
  } catch (e) {}
  return pick;
}

// ----- Outer ring -----
// At scale k, do the ring images fit without overlapping?
function ringFits(p, k, R) {
  const inner = R - p.h * k,
    gap = unit * ring.gap,
    bins = {};
  for (const [y, lo, hi] of p.rows) {
    for (let i = 0; i <= 8; i++) {
      const x = (lo + ((hi - lo) * i) / 8 - p.w / 2) * k;
      const far = inner + y * k;
      const key = Math.round(Math.hypot(x, far) / 4); // group points by distance from the centre
      const a = Math.atan2(x, far); // the point's angle
      const b = bins[key] || (bins[key] = [a, a]);
      b[0] = Math.min(b[0], a);
      b[1] = Math.max(b[1], a);
    }
  }
  // Every group must be narrower than one slice of the circle
  return Object.entries(bins).every(
    ([key, [a, b]]) => b - a + gap / Math.max(1, key * 4) <= TWO_PI / ring.count
  );
}

// Works out the ring size and pre-draws the images
function prepare() {
  const p = twoPics[ringIndex],
    R = (width / 2) * ring.zoom;
  let lo = 0,
    hi = R / p.h;
  for (let n = 0; n < 22; n++) {
    // binary search for the largest size that still fits
    const k = (lo + hi) / 2;
    if (ringFits(p, k, R)) lo = k;
    else hi = k;
  }
  const w = p.w * lo,
    h = p.h * lo;
  ringArt = { img: cropSprite(p, w, h, 1.5), w, h, inner: R - h };
  sprites = twoPics.map((q) => {
    // sprites for the pop-ups
    const k = (unit * popup.imageMax) / Math.max(q.w, q.h);
    return cropSprite(q, q.w * k, q.h * k, 1);
  });
}

// Draws the ring (out = how far it has been pushed outwards)
function drawRing(out) {
  for (let i = 0; i < ring.count; i++) {
    const a = ringAngle + (TWO_PI * i) / ring.count; // angle of image i
    push();
    translate(
      cx + cos(a) * (ringArt.inner + out),
      cy + sin(a) * (ringArt.inner + out)
    );
    rotate(a - HALF_PI); // line the image up with the circle, top facing the centre
    drawingContext.drawImage(
      ringArt.img,
      -ringArt.w / 2,
      0,
      ringArt.w,
      ringArt.h
    );
    pop();
  }
}

// ----- Pop-ups + the bag -----
// Adds a new object to the pile
function spawn() {
  const it = new Bubble(blobs.length);
  it.x = cx;
  it.y = cy;
  let best = Infinity;
  for (let n = 0; n < 30 && blobs.length; n++) {
    // find a spot that only overlaps slightly and is close to the centre
    const o = random(blobs),
      t = random(TWO_PI),
      d = o.rad + it.rad * random(0.2, 0.9);
    const x = constrain(o.x + Math.cos(t) * d, it.rad, width - it.rad);
    const y = constrain(o.y + Math.sin(t) * d, it.rad, height - it.rad);
    let overlap = 0;
    for (const p of blobs)
      overlap += Math.max(0, it.rad + p.rad - Math.hypot(p.x - x, p.y - y));
    const score =
      Math.abs(overlap - it.rad * 0.7) + Math.hypot(x - cx, y - cy) * 0.3;
    if (score < best) {
      best = score;
      it.x = x;
      it.y = y;
    }
  }
  it.born = millis(); // time it appeared
  blobs.push(it);
  playSound("popup", volume.pop);
}

// Animates each pop-in, then stops objects from overlapping
function pushApart() {
  const now = millis(),
    o = popup.bounce;
  for (const it of blobs) {
    const u = Math.min(1, (now - it.born) / (popup.time * 1000)); // age, 0–1
    it.k = 1 - Math.pow(1 - u, 3); // collision size
    it.s = 1 + (o + 1) * Math.pow(u - 1, 3) + o * Math.pow(u - 1, 2); // display size (with bounce)
    it.heavy = now - it.born < popup.every ? 8 : 1; // the newest object is heavier
  }
  // Resolve collisions in 4 passes
  for (let n = 0; n < 4; n++) {
    // Both nested loops need { } so the web editor doesn't throw an _LP error
    for (let i = 0; i < blobs.length; i++) {
      for (let j = i + 1; j < blobs.length; j++) {
        collide(blobs[i], blobs[j]); // check every pair
      }
    }
    for (const it of blobs) it.keepInside(); // keep objects on screen
  }
}

// Pushes two overlapping objects apart
function collide(A, B) {
  const dx = B.x - A.x,
    dy = B.y - A.y,
    gap = unit * popup.gap;
  const reach = A.rad * A.k + B.rad * B.k + gap;
  if (dx * dx + dy * dy >= reach * reach) return; // too far apart to touch
  let pen = Infinity,
    nx = 1,
    ny = 0; // overlap depth and push direction
  for (let j = 0; j < ND; j += ND / 16) {
    // test 16 directions
    const [ux, uy] = DIRS[j];
    const p = A.edge(j) + B.edge(j + ND / 2) + gap - (dx * ux + dy * uy);
    if (p <= 0) return; // there's a gap, so they're not touching
    if (p < pen) {
      pen = p;
      nx = ux;
      ny = uy;
    }
  }
  if (pen < 0.5) return;
  const mA = A.rad * A.rad * A.heavy,
    mB = B.rad * B.rad * B.heavy; // mass
  const wa = mB / (mA + mB),
    wb = 1 - wa,
    move = pen * popup.push; // lighter objects get pushed further
  A.x -= nx * move * wa;
  A.y -= ny * move * wa;
  B.x += nx * move * wb;
  B.y += ny * move * wb;
}

// Works out the outline that wraps around all the objects
function updateBag() {
  if (!blobs.length) return;
  const pad = unit * bag.padding;
  const h = DIRS.map(
    ([dx, dy], j) =>
      Math.max(
        ...blobs.map((o) => (o.x - cx) * dx + (o.y - cy) * dy + o.edge(j))
      ) + pad
  ); // furthest point in each direction
  const ox = (h[0] - h[ND / 2]) / 2,
    oy = (h[ND / 4] - h[(ND * 3) / 4]) / 2; // how far off-centre the pile is
  for (const o of blobs) {
    o.x -= ox * 0.04; // gently pull the whole pile back to the middle
    o.y -= oy * 0.04;
  }
  let r = buildArray(ND, (i) => {
    // convert into a radius for each direction
    let best = Infinity;
    for (let j = 0; j < ND; j++) {
      const c = DIRS[(i - j + ND) % ND][0];
      if (c > 0.05) best = Math.min(best, h[j] / c);
    }
    return Math.max(0, best);
  });
  for (let n = 0; n < bag.soft; n++)
    r = r.map((v, i) => (r[(i + ND - 1) % ND] + 2 * v + r[(i + 1) % ND]) / 4); // smooth the outline
  for (let i = 0; i < ND; i++) bagR[i] += (r[i] - bagR[i]) * bag.ease; // change gradually
}

// Draws the bag (z = scale factor)
function drawBag(z) {
  if (!blobs.length) return;
  fill(bag.fill);
  beginShape(); // start a custom shape
  for (let i = 0; i < ND; i++)
    vertex(cx + DIRS[i][0] * bagR[i] * z, cy + DIRS[i][1] * bagR[i] * z);
  endShape(CLOSE); // close the shape
}

// Sentence 1 types out → pause → sentence 2; the text fades once it explodes
function drawIntro() {
  if (!noteStart) noteStart = millis();
  const alpha =
    state === "grow" ? 1 : 1 - (millis() - boomTime) / (typing.fade * 1000);
  if (alpha <= 0) return;
  const lines = context.stage2;
  let t = millis() - noteStart,
    i = 0;
  while (i < lines.length - 1) {
    const time = (lines[i].length / typing.speed) * 1000 + typing.pause; // how long one sentence takes
    if (t < time) break;
    t -= time;
    i++; // move to the next sentence
  }
  drawTop(lines[i], t, alpha, "difference"); // "difference" inverts the text against the background
}

// ----- Grow + explode -----
function grow() {
  if (millis() - lastSpawn > popup.every) {
    lastSpawn = millis();
    spawn(); // add another object
  }
  pushApart();
  updateBag();
  drawBag(1);
  for (const o of blobs) o.show();
  const area = blobs.reduce((sum, o) => sum + 2 * o.rad * o.rad, 0); // reduce = running total
  const touched = blobs.length > 4 && Math.max(...bagR) >= ringArt.inner - 2; // the bag has reached the ring
  // Explode when the bag hits the ring, the screen is nearly full, or the limit is reached
  if (touched || area > width * height * 0.85 || blobs.length >= popup.max)
    explode();
}

function explode() {
  state = "boom"; // ★ BUG FIXED: this used to be "explore", so stage 3 was never reached
  boomTime = millis();
  console.log("boom!");
  playSound("explore", volume.boom); // here "explore" is the sound's name, so leave it as is
  const base = [...blobs]; // snapshot of the array
  for (let i = 0; i < boom.debris && base.length; i++) {
    const src = random(base),
      f = random(0.3, 0.7);
    blobs.push(src.shard(f)); // add fragments
  }
  for (const it of blobs) {
    const ang = atan2(it.y - cy, it.x - cx) + random(-0.6, 0.6); // fly away from the centre
    const v = unit * boom.speed * random(0.3, 1.3);
    it.vx = cos(ang) * v;
    it.vy = sin(ang) * v;
    it.spin = random(-7, 7); // tumble
    it.s = 1;
  }
}

function drawBoom(dt) {
  const t = (millis() - boomTime) / 1000; // seconds since the explosion
  if (t >= boom.time) {
    state = "gone"; // the explosion is over
    blobs = [];
    return;
  }
  drawingContext.globalAlpha = Math.max(0, 1 - t / 0.7);
  drawRing(unit * t * t); // the ring flies outwards, speeding up
  if (t < 0.3) {
    drawingContext.globalAlpha = 1 - t / 0.3;
    drawBag(1 + t * 2); // the bag swells, then vanishes
  }
  drawingContext.globalAlpha = 1 - Math.pow(t / boom.time, 2);
  const drag = Math.pow(0.25, dt); // air resistance
  for (const it of blobs) {
    it.x += it.vx * dt;
    it.y += it.vy * dt;
    it.a += it.spin * dt;
    it.vx *= drag;
    it.vy *= drag;
    it.show();
  }
  drawingContext.globalAlpha = 1; // back to normal
}

// ============================ 12. STAGE 3 ============================
// Impact stage: cut and throw the trash while the heatmap heats up

// Turns an SVG into canvases: 420px for drawing, and 48px (c.s) for the hotspot
function raster(e) {
  const r = e.naturalHeight / e.naturalWidth;
  const mk = (L) => drawnCanvas(e, r > 1 ? L / r : L, r > 1 ? L : L * r);
  const c = mk(420);
  c.s = mk(48);
  return c;
}

// Blueprint for one piece of trash hanging on a rope
class HangItem {
  constructor(slot, delay) {
    this.img = random(threePics); // random image
    let w = hangSize * random(piece.hangMin, 1);
    let h = (w * this.img.height) / this.img.width;
    if (h > hangSize * 1.1) {
      // too tall, so scale it down
      h = hangSize * 1.1;
      w = (h * this.img.width) / this.img.height;
    }
    Object.assign(this, {
      w,
      h,
      bw: w,
      bh: h, // current size and original size
      slot,
      delay,
      ax: slot.ax, // rope slot, drop time, x of the hanging point
      len: slot.len * random(0.96, 1.04), // rope length
      sp: random(0.008, 0.012),
      off: random(TWO_PI), // swaying rhythm
    });
    Object.assign(this, {
      fk: 1,
      free: false,
      clicks: 0, // size factor, rope cut?, click count
      heat: 0,
      spread: 0,
      boost: 1, // heat
      rope: 0,
      ang: 0,
      prev: 0,
      lag: 0,
      dir: 1, // rope and angles
      swayStart: -1e6,
      swayEnd: 0,
      hov: false, // swing on hover
      dropped: false,
      speed: 0,
      touching: false, // falling, collisions
      x: 0,
      y: 0,
      px: 0,
      py: 0, // position, and position in the previous frame
      rot: 0,
      tilt: 0,
      c: 0,
      cs: [], // angles, damping, collision circles
    });
  }
  // Position: x, y once it's falling; worked out from the rope while hanging
  pos() {
    if (this.free) return { x: this.x, y: this.y };
    return {
      x: this.ax - sin(this.ang) * this.rope,
      y: board.rail + cos(this.ang) * this.rope,
    };
  }
  // Is the mouse over this item?
  hit(mx, my) {
    const p = this.pos(),
      a = this.free ? this.rot : this.ang;
    const dx = mx - p.x,
      dy = my - p.y;
    return (
      abs(dx * cos(a) + dy * sin(a)) < this.w / 2 &&
      abs(-dx * sin(a) + dy * cos(a)) < this.h / 2
    );
  }
  // Cuts the rope, keeping the momentum of the swing
  detach() {
    const p = this.pos(),
      av = this.ang - this.prev; // angular speed
    const vx = -cos(this.ang) * this.rope * av + random(-1, 1);
    const vy = -sin(this.ang) * this.rope * av;
    Object.assign(this, {
      free: true,
      x: p.x,
      y: p.y,
      px: p.x - vx,
      py: p.y - vy,
      rot: this.ang,
      tilt: random(-piece.tilt, piece.tilt),
      fk: random(piece.fallMin, piece.fallMax), // its size changes as it falls
    });
  }
  // Approximates the shape with 1–3 circles to check for collisions
  circles() {
    const a = this.free ? this.rot : this.ang,
      co = cos(a),
      si = sin(a);
    const r = min(this.w, this.h) / 2,
      L = max(this.w, this.h) / 2 - r;
    const m = this.w / this.h,
      q = max(m, 1 / m); // long side ÷ short side
    const n = q < 1.3 ? 1 : q < 2 ? 2 : 3;
    return buildArray(n, (i) => {
      const o = n === 1 ? 0 : L * ((2 * i) / (n - 1) - 1);
      return m >= 1 ? [o * co, o * si, r] : [-o * si, o * co, r]; // [x, y, radius]
    });
  }
  // Updates the rope and swinging motion each frame
  update() {
    const t = max(0, (frameCount - this.delay) / 60),
      f = frameCount * this.sp;
    if (!this.dropped && !this.free && frameCount >= this.delay) {
      this.dropped = true;
      playSound("dropping", volume.fall); // drop sound
    }
    this.rope = this.free
      ? lerp(this.rope, 0, 0.08) // cut: the rope pulls back up
      : this.len * (1 - exp(-3.6 * t) * (cos(4.8 * t) + 0.75 * sin(4.8 * t))); // drops with a springy bounce
    const u = constrain((frameCount - this.swayStart) / (rope.time * 60), 0, 1); // hover-swing progress
    this.prev = this.ang;
    // Angle = idle sway + hover swing + wobble just after dropping
    this.ang =
      sin(f + this.off) * rope.sway +
      this.dir * rope.hover * sq(sin(PI * u)) +
      exp(-1.5 * t) * 0.05 * sin(4 * t + this.off);
    this.lag = lerp(this.lag, this.ang, rope.lag); // a delayed angle, which makes the rope curve
    if (this.free) {
      this.w = lerp(this.w, this.bw * this.fk, 0.06); // resize gradually
      this.h = lerp(this.h, this.bh * this.fk, 0.06);
    }
  }
  show() {
    const ctx = drawingContext;
    if (this.rope > 1) {
      // draw the rope
      push();
      translate(this.ax, board.rail);
      rotate(this.ang);
      const b =
        (this.ang - this.lag) * this.rope * rope.curve +
        sin(frameCount * this.sp * 0.8 + this.off) * rope.sag;
      noFill();
      stroke(...rgb(cream), rope.alpha);
      strokeWeight(rope.weight);
      bezier(
        0,
        0,
        b * 0.35,
        this.rope * 0.35,
        b,
        this.rope * 0.7,
        0,
        this.rope
      ); // curve defined by 4 points
      if (!this.free) {
        ctx.globalAlpha = constrain((frameCount - this.delay) / 20, 0, 1); // fade in
        ctx.drawImage(
          this.img,
          -this.w / 2,
          this.rope - this.h / 2,
          this.w,
          this.h
        );
        ctx.globalAlpha = 1;
      }
      pop();
    }
    if (this.free) {
      // draw the falling trash
      push();
      translate(this.x, this.y);
      rotate(this.rot);
      ctx.drawImage(this.img, -this.w / 2, -this.h / 2, this.w, this.h);
      pop();
    }
  }
  // Paints this item's hotspot onto the small canvas mc
  heatUp(mc) {
    this.heat = lerp(this.heat, this.clicks ? 1 : 0, glow.popup);
    if (this.heat < 0.02) return; // not warm yet
    this.spread = min(1, this.spread + 1 / (glow.seconds * 60)); // spreads gradually
    this.boost = lerp(this.boost, 1 + max(0, this.clicks - 1) * 0.2, 0.05); // more clicks = bigger
    const p = this.pos();
    const x = (p.x - zone.x) / board.cell,
      y = ((p.y - board.rail) * KY) / board.cell; // convert to heatmap cells
    const R =
      (max(this.w, this.h) *
        (0.6 + glow.spread * ease(this.spread)) *
        this.boost) /
      board.cell;
    const g = mc.createRadialGradient(x, y, 0, x, y, R); // round halo
    g.addColorStop(0, ink(glow.halo * this.heat));
    g.addColorStop(0.55, ink(glow.halo * 0.5 * this.heat));
    g.addColorStop(1, ink(0));
    mc.fillStyle = g;
    mc.fillRect(x - R, y - R, R * 2, R * 2);
    mc.save(); // hot core, shaped like the trash
    mc.translate(x, y);
    mc.rotate(this.free ? this.rot : this.ang);
    mc.globalAlpha = 0.05 * this.heat;
    for (let j = 0; j < 20; j++) {
      // stack 20 layers, each smaller than the last
      const k = (glow.size * this.boost * lerp(1, 0.08, j / 19)) / board.cell;
      mc.drawImage(
        this.img.s,
        (-this.w * k) / 2,
        (-this.h * k) / 2,
        this.w * k,
        this.h * k
      );
    }
    mc.restore();
  }
}

// Sets up (or resets) stage 3
function buildStage3() {
  items = [];
  held = null;
  clicked = false;
  doneAt = 0;
  warm = warmGoal = flood = 0;
  const n = floor(random(rope.min, rope.max + 1)),
    sw = zone.w / n,
    flip = random() < 0.5; // number of ropes, spacing, which length comes first
  hangSize = Math.min(piece.size, Math.sqrt(piece.area / (n * rope.each))); // trash size
  const mh =
    Math.min(1.1, Math.max(...threePics.map((c) => c.height / c.width))) *
    hangSize;
  const gap = hangSize > sw * 0.85 ? mh + 14 : mh * 0.5; // height difference between short and long ropes
  slots = buildArray(n, (i) => {
    const s = {
      ax: zone.x + sw * (i + 0.5) + random(-5, 5), // x of the hanging point
      left: rope.each - 1, // items still waiting to drop
      next: 0, // frame when the next one drops
      len:
        (i % 2 === 0) === flip
          ? random(rope.shortMin, rope.shortMax)
          : rope.long + gap + random(20), // alternate short and long
    };
    items.push(new HangItem(s, frameCount + i * 8)); // drop them one after another
    return s;
  });
}

// Draws one frame of stage 3
function drawStage3() {
  const f = scaleFit(),
    m = mouseAt();
  push();
  translate((width - board.width * f) / 2, (height - board.height * f) / 2); // centre the frame
  scale(f); // scale the 1920×1080 frame
  for (const s of slots) {
    if (!s.next || frameCount < s.next) continue;
    s.next = 0;
    items.push(new HangItem(s, frameCount)); // time to hang a new item
  }
  if (held) dragHeld(m);
  let over = false;
  for (const it of items) {
    it.update();
    const h = !held && (it.free || it.rope > it.len * 0.5) && it.hit(m.x, m.y);
    if (h) over = true;
    if (h && !it.free && !it.hov && frameCount >= it.swayEnd) {
      // the mouse has just arrived: give it a swing
      it.swayStart = frameCount;
      it.swayEnd = frameCount + rope.time * 60;
      it.dir = it.pos().x >= m.x ? -1 : 1; // lean away from the cursor
      playSound("dropping", volume.hover);
    }
    it.hov = h;
  }
  fallPhysics();
  cursor(held ? "grabbing" : over ? HAND : ARROW);
  drawFlow(
    hm.x,
    hm.y,
    board.cols,
    board.rows,
    board.cell,
    paintHeat((millis() / 1000) * flow.speed)
  ); // heatmap
  drawPaper(hm.x, hm.y, hm.w, hm.h, paperLook.heat);
  drawLines(); // hanging bar and floor
  for (const it of items) it.show();
  drawLegend(); // temperature bar
  if (shown()) drawPanel(); // start typing once the scene has faded in
  pop();
}

// Makes the held item follow the mouse
function dragHeld(m) {
  const tx = constrain(
    m.x - grip.x,
    zone.x + held.w / 2,
    zone.x + zone.w - held.w / 2
  );
  const ty = constrain(
    m.y - grip.y,
    board.rail + held.h / 2,
    floorY - held.h / 2
  );
  held.px = held.x; // remember the last position, so it can be thrown
  held.py = held.y;
  held.x = lerp(held.x, tx, 0.4); // follow smoothly
  held.y = lerp(held.y, ty, 0.4);
  if (dist(m.x, m.y, lastTouch.x, lastTouch.y) > toss.step) {
    playSound("throw", volume.throw); // whoosh on a big swing
    lastTouch = m;
  }
}

// Converts the mouse position on screen into 1920×1080 frame coordinates
function mouseAt() {
  const f = scaleFit();
  return {
    x: (mouseX - (width - board.width * f) / 2) / f,
    y: (mouseY - (height - board.height * f) / 2) / f,
  };
}

// Falling and collision physics
function fallPhysics() {
  for (const it of items) {
    if (it.free) it.rot += (it.tilt - it.rot) * 0.08; // ease towards its resting angle
    it.cs = it.circles();
    if (!it.free) Object.assign(it, it.pos()); // update x, y for hanging items
  }
  const fr = items.filter((o) => o.free && o !== held); // loose items
  const left = zone.x,
    right = zone.x + zone.w;
  for (const a of fr) {
    const vx = constrain(
      (a.x - a.px) * 0.99 + (left + zone.w / 2 - a.x) * piece.pull,
      -30,
      30
    ); // horizontal momentum
    const vy = constrain((a.y - a.py) * 0.99 + piece.gravity, -30, 30); // vertical momentum + gravity
    a.speed = Math.hypot(vx, vy);
    a.px = a.x;
    a.py = a.y;
    a.x += vx;
    a.y += vy;
    a.c = 0;
    const l = Math.min(...a.cs.map((c) => c[0] - c[2])); // left edge
    const rr = Math.max(...a.cs.map((c) => c[0] + c[2])); // right edge
    const tp = Math.min(...a.cs.map((c) => c[1] - c[2])); // top edge
    if (a.y + tp < board.rail) {
      a.y = board.rail - tp; // bounce off the ceiling
      a.py = a.y - abs(vy) * 0.5;
    }
    if (a.x + l < left) {
      a.x = left - l; // bounce off the left wall
      a.px = a.x - abs(vx) * 0.5;
    }
    if (a.x + rr > right) {
      a.x = right - rr; // bounce off the right wall
      a.px = a.x + abs(vx) * 0.5;
    }
  }
  for (let k = 0; k < 10; k++) {
    // repeat 10 times to keep things stable
    for (const a of fr) {
      for (const b of items) {
        if (
          b === a ||
          b === held ||
          abs(b.x - a.x) > 340 ||
          abs(b.y - a.y) > 340
        )
          continue; // skip items that are far away
        for (const [ax, ay, ra] of a.cs) {
          for (const [bx, by, rb] of b.cs) {
            const dx = b.x + bx - (a.x + ax),
              dy = b.y + by - (a.y + ay);
            const d = Math.hypot(dx, dy) || 0.01,
              m = ra + rb;
            if (d >= m) continue; // not touching
            const p = min(m - d, 14) * (b.free ? 0.5 : 1); // how hard to push apart
            a.x -= (dx / d) * p;
            a.y -= (dy / d) * p;
            a.c = max(a.c, 0.12); // damping
          }
        }
      }
      for (const [ox, oy, r] of a.cs) {
        let d = a.y + oy + r - floorY;
        if (d > 0) {
          a.y -= d; // resting on the floor
          a.c = max(a.c, 0.4);
        }
        d = board.rail - (a.y + oy - r);
        if (d > 0) a.y += d;
        d = left - (a.x + ox - r);
        if (d > 0) a.x += d;
        d = a.x + ox + r - right;
        if (d > 0) a.x -= d;
      }
    }
  }
  for (const a of fr) {
    a.px += (a.x - a.px) * a.c; // lose momentum on contact
    const touching = a.c > 0;
    if (touching && !a.touching && a.speed > toss.impact)
      playSound(
        "throw",
        volume.drop * map(a.speed, toss.impact, 20, 0.4, 1, true)
      ); // map() converts one number range into another
    a.touching = touching;
  }
}

// Draws the hanging bar, floor and hanging points
function drawLines() {
  stroke(cream);
  strokeWeight(3);
  line(zone.x, board.rail, zone.x + zone.w, board.rail); // hanging bar
  strokeWeight(2);
  line(zone.x, floorY, zone.x + zone.w, floorY); // floor
  noStroke();
  fill(cream);
  for (const s of slots) ellipse(s.ax, board.rail, 6, 6); // hanging points
}

// Paints every hotspot and returns the pixels for drawFlow
function paintHeat(t) {
  const mc = heatMask;
  mc.clearRect(0, 0, board.cols, board.rows); // clear
  mc.globalCompositeOperation = "lighter"; // overlapping heat adds up
  let fallen = 0;
  warmGoal = 0;
  for (const it of items) {
    if (it.free) fallen++; // count the fallen items
    warmGoal += it.clicks * warming.step;
    it.heatUp(mc);
  }
  flood = lerp(flood, fallen / max(1, slots.length * rope.each), 0.012); // how high the heat has risen
  for (let c = 0; c < board.cols; c++) {
    const fh =
      board.rows * glow.flood * flood * (0.8 + 0.5 * noise(c * 0.12, t)); // column height, with a ripple
    if (fh < 0.5) continue;
    const g = mc.createLinearGradient(0, board.rows, 0, board.rows - fh),
      a = glow.strength * flood;
    g.addColorStop(0, ink(a));
    g.addColorStop(0.65, ink(a * 0.7));
    g.addColorStop(1, ink(0));
    mc.fillStyle = g;
    mc.fillRect(c, board.rows - fh, 1, fh);
  }
  return mc.getImageData(0, 0, board.cols, board.rows).data;
}

// Draws the temperature bar and the warming figure
function drawLegend() {
  warm = lerp(warm, min(warming.max, warmGoal), 0.03); // the number climbs gradually
  const y = hm.y + hm.h + 18,
    right = hm.x + hm.w - 1;
  noStroke();
  for (let x = hm.x; x < right; x += 3) {
    fill(...ramp(flowStops, (x - hm.x) / hm.w)); // colour strip
    rect(x, y, min(3, right - x), 4);
  }
  const mx = hm.x + (hm.w * warm) / warming.max; // marker position
  stroke(cream);
  strokeWeight(2);
  line(mx, y - 5, mx, y + 9);
  noStroke();
  textSize(warming.text);
  fill(cream);
  textAlign(LEFT, BASELINE);
  text(label.cool, hm.x, floorY);
  textAlign(RIGHT, BASELINE);
  text(label.hot, right, floorY);
  textAlign(CENTER, BASELINE);
  text(label.warm + warm.toFixed(2) + "°C", hm.x + hm.w / 2, floorY); // toFixed(2) = 2 decimal places
}

// Wraps lines so the text doesn't spill onto the heatmap
function wrapText(g, str, maxW) {
  const out = [];
  for (const para of str.normalize("NFC").split("\n")) {
    let row = "";
    for (const w of para.split(" ")) {
      const test = row ? row + " " + w : w; // try adding one more word
      if (row && g.measureText(test).width > maxW) {
        out.push(row); // the line is full, so start a new one
        row = w;
      } else row = test;
    }
    out.push(row);
  }
  return out;
}

// Types out the stage 3 narration above the hanging bar
function drawPanel() {
  // done = nothing left waiting and everything has fallen
  const done =
    slots.length > 0 &&
    slots.every((s) => !s.left && !s.next) &&
    items.every((i) => i.free);
  if (done && !doneAt) doneAt = millis();
  setNote(
    context.stage3[
      doneAt && millis() - doneAt > panel.end ? 2 : clicked ? 1 : 0
    ]
  ); // pick the right sentence
  const g = drawingContext;
  g.save();
  Object.assign(g, {
    font: fontOf(panel.size),
    textAlign: "left",
    textBaseline: "top",
    fillStyle: cream,
  });
  const lines = wrapText(g, note, panel.width);
  const lead = panel.size * panel.line; // line spacing
  const y =
    board.rail - panel.gap - ((lines.length - 1) * lead + panel.size * 1.1); // keeps the text just above the bar
  let n = letters(millis() - noteStart); // number of characters to show
  for (let i = 0; i < lines.length; i++) {
    g.fillText(lines[i].slice(0, Math.max(0, n)), panel.x, y + i * lead);
    n -= lines[i].length + 1; // subtract what this line used
  }
  g.restore();
}

// Click: cut a hanging item, or pick up a fallen one
function pressStage3() {
  const m = mouseAt();
  for (let i = items.length - 1; i >= 0; i--) {
    const it = items[i];
    if ((!it.free && it.rope < it.len * 0.5) || !it.hit(m.x, m.y)) continue;
    if (!it.free) {
      // still hanging: a click cuts the rope
      it.detach();
      it.clicks = 1;
      clicked = true;
      playSound("explore2", volume.cut);
      if (it.slot.left > 0) {
        it.slot.left--;
        it.slot.next = frameCount + rope.delay; // schedule the next item
      }
    } else {
      // already fallen: pick it up
      held = items.splice(i, 1)[0];
      items.push(held); // bring it to the front
      grip = { x: m.x - held.x, y: m.y - held.y };
      pressAt = lastTouch = m;
      playSound("throw", volume.throw);
    }
    return false; // block the browser's default behaviour
  }
}

// Release: add heat (if just clicked) or throw
function releaseStage3() {
  if (!held) return;
  const m = mouseAt();
  if (dist(m.x, m.y, pressAt.x, pressAt.y) < 6)
    held.clicks = min(held.clicks + 1, 4); // a click without dragging = more heat
  const v = Math.hypot(held.x - held.px, held.y - held.py); // throw speed
  if (v > toss.speed)
    playSound("throw", volume.throw * map(v, toss.speed, 40, 0.4, 1, true));
  held.px = held.x - (held.x - held.px) * 0.6; // keep 60% of the momentum
  held = null;
}

// ============================ 13. MOUSE + WINDOW ============================
// p5 calls this automatically when the mouse is pressed
function mousePressed() {
  if (!ready || !stage || !shown() || leaveAt) return; // ignore clicks during transitions
  if (stage === 1) pressStage1();
  else if (stage === 3) return pressStage3();
}

// While the mouse is held and moved
function mouseDragged() {
  if (stage === 1) dragStage1();
}

// When the mouse is released
function mouseReleased() {
  if (stage === 1) releaseStage1();
  else if (stage === 3) releaseStage3();
}

// Double-click the bin to zoom into it
function doubleClicked() {
  if (stage === 1 && shown() && !zoomStart && inside(binBox()) && canZoom())
    zoomStart = millis();
}

// When the window is resized
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  placeButtons();
  clearTimeout(resizeTimer); // cancel the previous timer
  resizeTimer = setTimeout(() => {
    if (stage === 1 || stage === 2) buildStage(); // stage 3 scales itself with the frame
  }, 250); // wait until 250ms after the last resize
}
