
// ======================= BẢNG MÀU =======================
let COLOR_PALETTE = {
  ivory: "#f4f1ec", // Warm Ivory
  aether: "#7ec0e3", // Aether Blue
  midnight: "#0a0e58", // Deep Midnight Blue
  orange: "#fd4e17", // Flame Orange
  cobalt: "#0d39a4", // Cobalt Blue
  black: "#020202", // Carbon Black
  peach: "#fb9b74", // màu giữa cam và ngà trong dải nóng → lạnh
};

// Đổi màu khung so với file SVG gốc (khung cam → ngà, chi tiết xanh cobalt → cam, xanh đêm giữ nguyên)
let FRAME_RECOLOR = {
  "#fd4e17": COLOR_PALETTE.ivory,
  "#0d39a4": COLOR_PALETTE.orange,
};

// Dải màu của bức tranh, từ LẠNH (0) đến NÓNG (1). Lấy theo thanh màu dọc trong bảng màu.
let HEAT_RAMP = [
  COLOR_PALETTE.black,
  COLOR_PALETTE.midnight,
  COLOR_PALETTE.cobalt,
  COLOR_PALETTE.aether,
  COLOR_PALETTE.ivory,
  COLOR_PALETTE.peach,
  COLOR_PALETTE.orange,
];

// ======================= FONT (vẽ chữ trên canvas) =======================
// Vẽ chữ bằng drawingContext để dùng được cả danh sách font dự phòng (textFont của p5 chỉ nhận 1 tên).
let FONT_TEXT = '"neue-haas-grotesk-display", "Neue Haas Grotesk Display Pro", "Helvetica Neue", Arial, sans-serif';

// ======================= GHI CHÚ CHO THẺ HOVER =======================
// Tên ngắn dùng trong câu hỏi ("Guess how much ... 1 kg of Prawns ...")
let FOOD_SHORT_NAMES = {
  beef: "Beef",
  lamb: "Lamb",
  prawn: "Prawns",
  fish: "Farmed Fish",
  pig: "Pork",
  egg: "Eggs",
  can_sugar: "Cane Sugar",
  tomato: "Tomatoes",
  pea: "Peas",
  banana: "Bananas",
  apple: "Apples",
  milk: "Milk",
};

// Mỗi món 1 câu ghi chú. Tất cả % đã đối chiếu với số liệu theo khâu trong data.js.
let NOTES = {
  beef: "Cows burp methane, and forests are cleared for pasture: farm and land use make up 80% of the footprint.",
  lamb: "Sheep are ruminants like cows, so most of it (68%) comes from the farm, mainly methane.",
  prawn: "Half comes from the farm ponds, and another 29% is prawns lost along the supply chain.",
  fish: "Pond farming is 59% of it. Still about 7× lower than beef per kg.",
  pig: "Pigs are not ruminants, so they burp little methane: feed is the largest part (35%). About 1/8 of beef.",
  egg: "Nearly half (47%) is the feed the hens eat.",
  can_sugar: "Clearing land for cane is 39% and transport is 25%: one of the few foods where transport really counts.",
  tomato: "About a third (32%) comes from tomatoes lost along the supply chain before they reach you.",
  pea: "Peas make their own nitrogen, so they need little fertiliser. Most of the small total (74%) is on the farm.",
  banana: "Transport is its biggest stage (34%), yet the total is still under 1 kg.",
  apple: "Orchard trees store carbon, so land use counts slightly negative (−7%). Transport is 22%.",
  milk: "Dairy cows burp methane too (39% of the gas mix), but each cow gives a lot of milk: about 32× lower than beef. The farm is 48% of it.",
};

// Các khâu trong chuỗi cung ứng (OWID), gộp lại cho cột màu trên thẻ.
// Thứ tự trong mảng = thứ tự từ TRÊN xuống DƯỚI trong cột (giống hình thiết kế).
let STAGE_GROUPS = [
  { name: "Supply chain", color: COLOR_PALETTE.ivory, keys: ["processing", "transport", "retail", "packaging"] },
  { name: "Animal feed", color: COLOR_PALETTE.aether, keys: ["animal_feed"] },
  { name: "Farm", color: COLOR_PALETTE.orange, keys: ["farm"] },
  { name: "Land use", color: COLOR_PALETTE.cobalt, keys: ["land_use_change"] },
];
let LOSS_NAME = "Lost on the way"; // khâu "losses": thực phẩm hỏng/mất trước khi tới cửa hàng

// Câu phản hồi sau khi bấm Lock in, theo độ chính xác. Mỗi lần chơi chọn ngẫu nhiên 1 câu trong mức.
let FEEDBACK = [
  { min: 90, lines: ["Spot on! You've got a carbon eye.", "Nailed it.", "Climate expert unlocked."] },
  { min: 70, lines: ["So close. Nice sizing.", "Almost there!", "Sharp guess."] },
  {
    min: 40,
    lines: ["Not bad, but the real size might surprise you.", "Halfway there.", "The footprint fooled you a little."],
  },
  { min: 0, lines: ["Way off! Food footprints are tricky.", "That one's sneaky.", "Bet you didn't expect that."] },
];

let GASES = [
  { key: "co2", label: "CO₂" },
  { key: "ch4", label: "CH₄" },
  { key: "n2o", label: "N₂O" },
];

// ======================= CÀI ĐẶT =======================
let FIGURE_COVERAGE = 0.8; // phần thân được lấp khối bao nhiêu (trước khi trừ khe hở)
let GRID_CELL_SIZE = 2.5; // lưới mịn hơn để tìm được vị trí sát nhau
let SHAPE_GAP = 1.2; // khe hở nhỏ để các khối gần nhau nhưng vẫn phân biệt được
let PACKING_RING = 7; // vành đai quanh khối dùng để chấm điểm "khít"
let EXPLORE_FILL = 0.62; // màn khám phá: tổng diện tích các hình ≈ 62% vùng rơi (xếp chồng lên nhau gần kín)
let PARTICLE_BASE = 4; // màn khám phá: số hạt tối thiểu của 1 món khi bấm vào
let PARTICLES_PER_EMISSION = 2.8; // số hạt thêm theo phát thải (hạt = BASE + PER × kg^0,6) → bò ra nhiều hạt nhất
let PARTICLE_FILL = 0.48; // tổng diện tích mọi hạt ≈ 48% vùng rơi → cỡ hạt tự tính, to vừa phải, đều nhau
let DROP_EVERY = 380; // màn khám phá: mỗi món rơi cách nhau 0,38 giây
let PICTURE_BANDS = 13; // số dải màu dọc trong tranh
let SQUARES_PER_BAND = 4; // ô nhỏ hơn để thấy được các nhánh màu mảnh

// ======================= BIẾN TRẠNG THÁI =======================
let screen = "game"; // "game" hoặc "explore"
let SEED; // hạt giống random: mỗi lần tải trang là 1 số mới → khối bên trong mỗi lần mỗi khác
let seededRandom; // hàm random có hạt giống riêng cho từng món (xem mulberry32)
let figureGenerationQueue = []; // các món chưa xếp khối, sẽ xếp dần trong lúc chơi (thay cho màn loading)
let canvasElement; // thẻ <canvas> của p5
let canvasTouchActive = false;

// Trò chơi
let gameState = null; // món mẫu, món bí ẩn và kích thước trong màn chơi
let gamePhase = "guess"; // "guess" (đang kéo) hoặc "reveal" (đã bấm Lock in)
let revealProgress = 0; // tiến trình hoạt ảnh hiện đáp án, 0 → 1
let dragging = null; // đang kéo cái gì

// Khám phá
let physics = null; // đối tượng GravityFall (vật lý rơi)
let exploreState = {}; // vị trí vùng rơi, trục, tranh
let heatDrips = []; // nhiệt đang "nhỏ" dần vào tranh sau mỗi lần bấm
let heatSpots = []; // các đốm tròn xuất hiện khi từng món được bung
let pressInfo = null; // lần nhấn chuột gần nhất (để phân biệt "bấm" với "kéo")
let touchPicked = null; // món đã chạm một lần để xem chú thích
let usingTouch = false;
let released = 0; // tổng kg CO2e đã thả vào tranh
let TOTAL_EMISSIONS = 0; // tổng kg CO2e của cả 12 món

// Tranh pixel
let columns = []; // mỗi phần tử là 1 HeatColumn
let heat = null; // nhiệt của từng ô vuông
let heatNext = null;
let heatColorLookup = []; // 256 màu tính sẵn từ HEAT_RAMP

// Các phần tử HTML
let dom = {};

// =====================================================================
//  SETUP & DRAW
// =====================================================================
function setup() {
  frameRate(30); // AI HELPED: giới hạn mục tiêu FPS; hiệu ứng dùng thời gian để giữ nhịp.
  let canvas = createCanvas(windowWidth, windowHeight);
  canvas.parent("scene");
  canvasElement = canvas.elt;
  canvasElement.setAttribute("aria-label", "Food figures sized by greenhouse gas emissions per kilogram");
  canvasElement.addEventListener("touchcancel", () => {
    canvasTouchActive = false;
    dragging = null;
    pressInfo = null;
  });

  FOOD_FIGURES.forEach(prepareFigure);
  TOTAL_EMISSIONS = FOOD_FIGURES.reduce((sum, f) => sum + f.total, 0);
  buildRampLUT();
  connectDom();

  SEED = floor(random(1000000000));
  newGame();
}

function draw() {
  clear(); // nền do CSS vẽ (gradient), canvas chỉ cần trong suốt
  generateOneInBackground();

  if (screen === "game") {
    drawGame();
  } else {
    drawExplore();
  }
}

// Không làm lúc đang kéo để thao tác kéo không bị giật.
function generateOneInBackground() {
  if (dragging || figureGenerationQueue.length === 0) return;
  let food = figureGenerationQueue.shift();
  if (food.seed !== SEED) generateFigure(food);
}

// Đưa toàn bộ món vào hàng đợi xếp lại (khi đổi SEED)
function queueAllFigures(firstOnes) {
  figureGenerationQueue = firstOnes.concat(FOOD_FIGURES.filter((f) => !firstOnes.includes(f)));
}

// Đảm bảo 1 món đã có khối trước khi vẽ
function ensureGenerated(food) {
  if (food.seed !== SEED) generateFigure(food);
}

// =====================================================================
//  CHUẨN BỊ HÌNH
// =====================================================================
function prepareFigure(food) {
  // AI HELPED: Path2D là đối tượng có sẵn của canvas, nhận thẳng chuỗi "d" của <path> trong SVG.
  // Nhờ vậy khung vẽ trong Illustrator được vẽ lại y nguyên mà không cần đổi sang beginShape/vertex.
  food.paths = food.frame.map(([d, color]) => [new Path2D(d), FRAME_RECOLOR[color] || color]);

  let [x, y, w, h] = food.bbox;
  food.cx = x + w / 2; // tâm khung bao
  food.cy = y + h / 2;

  // AI HELPED: tâm khối lượng (trọng tâm) của bao lồi, tính bằng công thức "shoelace".
  // Matter.js đặt vật thể quanh đúng điểm này, nên khi vẽ phải dịch hình về đây thì hình mới khớp vật thể.
  let area = 0;
  let sx = 0;
  let sy = 0;
  for (let i = 0; i < food.hull.length; i++) {
    let [x0, y0] = food.hull[i];
    let [x1, y1] = food.hull[(i + 1) % food.hull.length];
    let cross = x0 * y1 - x1 * y0;
    area += cross;
    sx += (x0 + x1) * cross;
    sy += (y0 + y1) * cross;
  }
  food.hx = sx / (3 * area);
  food.hy = sy / (3 * area);

  // Mật độ = kg CO2e trên 1 đơn vị diện tích thân (của hình gốc). Dùng để tính tỉ lệ phóng.
  food.density = food.total / food.bodyArea;
  food.seed = null;
}

// =====================================================================
//  XẾP KHỐI NGẪU NHIÊN BÊN TRONG (tỉ lệ diện tích các khí luôn đúng số liệu)
// =====================================================================

// AI HELPED: mulberry32 là bộ sinh số ngẫu nhiên có hạt giống, cho ra số 0–1 giống random().
// Một bản JavaScript khớp với đoạn này xuất hiện tại:
// https://github.com/bryc/code/blob/master/jshash/PRNGs.md#mulberry32
// Nguồn gốc trực tiếp và giấy phép của bản sao trong dự án chưa được xác minh; xem THIRD_PARTY_NOTICES.md.
// Mỗi món dùng hạt giống riêng (SEED trộn với tên món), nên xếp lại 1 món không làm đổi các món khác.
function mulberry32(seed) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h;
}

// Biến vùng thân thành lưới ô: 1 = nằm trong thân, 0 = ngoài
function buildMask(food) {
  let xs = food.poly.map((p) => p[0]);
  let ys = food.poly.map((p) => p[1]);
  let ox = Math.min(...xs) - GRID_CELL_SIZE;
  let oy = Math.min(...ys) - GRID_CELL_SIZE;
  let gw = Math.ceil((Math.max(...xs) - ox) / GRID_CELL_SIZE) + 2;
  let gh = Math.ceil((Math.max(...ys) - oy) / GRID_CELL_SIZE) + 2;

  // Vẽ đa giác thân lên 1 canvas nhỏ rồi đọc lại điểm ảnh
  let c = document.createElement("canvas");
  c.width = gw;
  c.height = gh;
  let g = c.getContext("2d");
  g.beginPath();
  food.poly.forEach(([x, y], i) => {
    if (i === 0) g.moveTo((x - ox) / GRID_CELL_SIZE, (y - oy) / GRID_CELL_SIZE);
    else g.lineTo((x - ox) / GRID_CELL_SIZE, (y - oy) / GRID_CELL_SIZE);
  });
  g.closePath();
  g.fill();

  let pixels = g.getImageData(0, 0, gw, gh).data;
  let inside = new Uint8Array(gw * gh);
  let cells = [];
  for (let i = 0; i < gw * gh; i++) {
    if (pixels[i * 4 + 3] > 160) {
      inside[i] = 1;
      cells.push(i);
    }
  }
  return { ox, oy, gw, gh, inside, cells };
}

// Điểm (lx, ly) (toạ độ riêng của khối, đã xoay) có nằm trong khối s nới rộng thêm e không?
function insideShape(shape, localX, localY, padding) {
  if (shape.type === "circle") return localX * localX + localY * localY <= (shape.r + padding) ** 2;
  if (shape.type === "half") return localY <= padding && localX * localX + localY * localY <= (shape.r + padding) ** 2;
  if (shape.type === "rect")
    return Math.abs(localX) <= shape.w / 2 + padding && Math.abs(localY) <= shape.h / 2 + padding;
  // viên thuốc: đoạn thẳng dài L, bán kính h/2
  let L = shape.w / 2 - shape.h / 2;
  let qx = localX - Math.max(-L, Math.min(L, localX));
  return qx * qx + localY * localY <= (shape.h / 2 + padding) ** 2;
}

function shapeRadius(shape) {
  if (shape.type === "circle" || shape.type === "half") return shape.r;
  if (shape.type === "rect") return Math.hypot(shape.w, shape.h) / 2;
  return shape.w / 2;
}

function shapeArea(shape) {
  if (shape.type === "circle") return Math.PI * shape.r ** 2;
  if (shape.type === "half") return (Math.PI * shape.r ** 2) / 2;
  if (shape.type === "rect") return shape.w * shape.h;
  return shape.w * shape.h - (1 - Math.PI / 4) * shape.h ** 2;
}

// Nếu hợp lệ, trả về điểm "khít" = tỉ lệ ô bị chặn trong vành đai quanh khối (càng sát tường/khối khác càng cao).
// Chọn vị trí khít nhất giúp các khối xếp sát nhau như hình vẽ tay, ít khoảng trống lẻ.
function testShape(mask, used, shape) {
  let searchRadius = shapeRadius(shape) + SHAPE_GAP + PACKING_RING;
  let cosine = Math.cos(-shape.a);
  let sine = Math.sin(-shape.a);
  let x0 = Math.floor((shape.x - searchRadius - mask.ox) / GRID_CELL_SIZE);
  let x1 = Math.ceil((shape.x + searchRadius - mask.ox) / GRID_CELL_SIZE);
  let y0 = Math.floor((shape.y - searchRadius - mask.oy) / GRID_CELL_SIZE);
  let y1 = Math.ceil((shape.y + searchRadius - mask.oy) / GRID_CELL_SIZE);
  let score = 0;
  let ring = 0;

  for (let gridY = y0; gridY <= y1; gridY++) {
    for (let gridX = x0; gridX <= x1; gridX++) {
      let offsetX = mask.ox + (gridX + 0.5) * GRID_CELL_SIZE - shape.x;
      let offsetY = mask.oy + (gridY + 0.5) * GRID_CELL_SIZE - shape.y;
      let localX = offsetX * cosine - offsetY * sine;
      let localY = offsetX * sine + offsetY * cosine;
      let outside = gridX < 0 || gridY < 0 || gridX >= mask.gw || gridY >= mask.gh;
      let i = gridY * mask.gw + gridX;
      let blocked = outside || !mask.inside[i] || used[i];

      if (insideShape(shape, localX, localY, 0)) {
        if (blocked) return -1;
      } else if (insideShape(shape, localX, localY, SHAPE_GAP)) {
        if (!outside && used[i]) return -1;
      } else if (insideShape(shape, localX, localY, SHAPE_GAP + PACKING_RING)) {
        ring++;
        if (blocked) score++;
      }
    }
  }
  return ring ? score / ring : 0;
}

// Đánh dấu các ô mà khối (cộng khe hở) đã chiếm
function markShape(mask, used, shape) {
  let searchRadius = shapeRadius(shape) + SHAPE_GAP;
  let cosine = Math.cos(-shape.a);
  let sine = Math.sin(-shape.a);
  for (
    let gridY = Math.floor((shape.y - searchRadius - mask.oy) / GRID_CELL_SIZE);
    gridY <= Math.ceil((shape.y + searchRadius - mask.oy) / GRID_CELL_SIZE);
    gridY++
  ) {
    for (
      let gridX = Math.floor((shape.x - searchRadius - mask.ox) / GRID_CELL_SIZE);
      gridX <= Math.ceil((shape.x + searchRadius - mask.ox) / GRID_CELL_SIZE);
      gridX++
    ) {
      if (gridX < 0 || gridY < 0 || gridX >= mask.gw || gridY >= mask.gh) continue;
      let offsetX = mask.ox + (gridX + 0.5) * GRID_CELL_SIZE - shape.x;
      let offsetY = mask.oy + (gridY + 0.5) * GRID_CELL_SIZE - shape.y;
      if (insideShape(shape, offsetX * cosine - offsetY * sine, offsetX * sine + offsetY * cosine, SHAPE_GAP))
        used[gridY * mask.gw + gridX] = 1;
    }
  }
}

// Từ diện tích mong muốn → kích thước khối (k < 1 là thu nhỏ khi không còn chỗ)
function shapeFromPiece(piece, areaScale) {
  let A = piece.area * areaScale;
  if (piece.type === "circle") return { type: "circle", r: Math.sqrt(A / Math.PI) };
  if (piece.type === "half") return { type: "half", r: Math.sqrt((2 * A) / Math.PI) };
  if (piece.type === "rect") return { type: "rect", w: Math.sqrt(A * piece.ratio), h: Math.sqrt(A / piece.ratio) };
  let h = Math.sqrt(A / (piece.ratio - (1 - Math.PI / 4)));
  return { type: "pill", w: h * piece.ratio, h };
}

// Thử nhiều vị trí ngẫu nhiên, giữ vị trí khít nhất. Không vừa thì thu nhỏ dần rồi thử lại.
function tryPlace(mask, used, piece) {
  for (let areaScale of [1, 0.85, 0.72, 0.6, 0.5, 0.4]) {
    let best = null;
    let bestScore = -1;
    let valid = 0;
    for (let n = 0; n < 400 && valid < 32; n++) {
      let cell = mask.cells[Math.floor(seededRandom() * mask.cells.length)];
      let shape = shapeFromPiece(piece, areaScale);
      shape.x = mask.ox + ((cell % mask.gw) + seededRandom()) * GRID_CELL_SIZE;
      shape.y = mask.oy + (Math.floor(cell / mask.gw) + seededRandom()) * GRID_CELL_SIZE;
      // chữ nhật dài thì nghiêng ít (giống hình vẽ tay), còn lại xoay tự do
      if (piece.type === "rect" && piece.ratio > 3)
        shape.a = (seededRandom() - 0.5) * 1.1 + (seededRandom() < 0.2 ? Math.PI / 2 : 0);
      else shape.a = seededRandom() * Math.PI * 2;
      let score = testShape(mask, used, shape);
      if (score >= 0) {
        valid++;
        if (score > bestScore) {
          bestScore = score;
          best = shape;
        }
      }
    }
    if (best) {
      markShape(mask, used, best);
      best.gas = piece.gas;
      return best;
    }
  }
  return null;
}

// Chia diện tích của 1 khí thành vài mảnh: lúc 1 khối to, lúc nhiều khối nhỏ (ngẫu nhiên)
function piecesFor(gas, A, minA) {
  let maxN = Math.max(1, Math.min(7, Math.floor(A / minA / 1.6)));
  let n = maxN < 2 || seededRandom() < 0.25 ? 1 : 2 + Math.floor(seededRandom() * (maxN - 1));

  // AI HELPED: trọng số -log(1 - u) (phân phối mũ) tạo ra kích thước chênh lệch tự nhiên: vài mảnh to, nhiều mảnh nhỏ.
  let weights = [];
  for (let i = 0; i < n; i++) weights.push(-Math.log(1 - seededRandom() * 0.999));
  let sum = weights.reduce((a, b) => a + b);
  weights = weights.map((w) => Math.max(minA, (A * w) / sum));
  sum = weights.reduce((a, b) => a + b);

  let pieces = weights.map((w) => ({ gas, area: (w * A) / sum })).sort((a, b) => b.area - a.area);
  pieces.forEach((p) => {
    if (gas === "co2") {
      p.type = "circle";
    } else if (gas === "ch4") {
      p.type = "rect";
      let r = seededRandom();
      // vuông, chữ nhật ngắn, hoặc thanh dài
      if (r < 0.3) p.ratio = 1 + seededRandom() * 0.25;
      else if (r < 0.65) p.ratio = 1.4 + seededRandom() * 1.2;
      else p.ratio = 3.5 + seededRandom() * 4.5;
    } else {
      p.type = "pill";
      p.ratio = 2 + seededRandom() * 1.4;
    }
  });
  // CO2: thêm 1–2 nửa hình tròn trong các mảnh nhỏ nhất
  if (gas === "co2" && n > 1) {
    let halves = Math.floor(seededRandom() * Math.min(3, n));
    for (let i = 0; i < halves; i++) pieces[n - 1 - i].type = "half";
  }
  return pieces;
}

function generateFigure(food) {
  let state = createFigureState(food);
  prepareGasPieces(food, state);
  placeFigurePieces(state);
  fillFigureGaps(food, state);
  balanceGasAreas(state);
  styleFigureShapes(state.shapes);
  food.shapes = state.shapes;
  food.seed = SEED;
}

function createFigureState(food) {
  seededRandom = mulberry32(SEED ^ hashString(food.id));
  let M = buildMask(food);
  let used = new Uint8Array(M.gw * M.gh);
  let fillArea = FIGURE_COVERAGE * food.bodyArea;
  let minA = food.bodyArea * 0.0025;
  let target = {};
  let got = {};
  let fails = {};
  let pieces = [];

  return { M, used, fillArea, minA, target, got, fails, pieces, shapes: [] };
}

function prepareGasPieces(food, state) {
  let { fillArea, minA, target, got, fails, pieces } = state;
  // 1) Mỗi khí được chia diện tích theo đúng tỉ lệ trong số liệu
  GASES.forEach((g) => {
    let v = food.gas[g.key];
    if (v / food.total > 0.003) {
      target[g.key] = (fillArea * v) / food.total;
      got[g.key] = 0;
      fails[g.key] = 0;
      pieces.push(...piecesFor(g.key, target[g.key] * 0.8, minA));
    }
  });
}

function addFigureShape(state, shape) {
  if (shape) {
    state.shapes.push(shape);
    state.got[shape.gas] += shapeArea(shape);
  }
  return shape;
}

function placeFigurePieces(state) {
  let { pieces, M, used } = state;
  pieces.sort((a, b) => b.area - a.area);
  for (let piece of pieces) addFigureShape(state, tryPlace(M, used, piece));
}

function fillFigureGaps(food, state) {
  let { target, got, fails, minA, M, used } = state;
  // 3) Lấp chỗ trống, luôn ưu tiên khí đang thiếu nhiều nhất
  for (let n = 0; n < 90; n++) {
    let live = Object.keys(target).filter((g) => fails[g] < 6 && target[g] - got[g] > minA);
    if (live.length === 0) break;
    let g = live.sort((a, b) => got[a] / target[a] - got[b] / target[b])[0];
    let A = Math.max(minA, Math.min((target[g] - got[g]) * (0.3 + seededRandom() * 0.5), food.bodyArea * 0.05));
    if (addFigureShape(state, tryPlace(M, used, piecesFor(g, A, minA)[0]))) fails[g] = 0;
    else fails[g]++;
  }
}

function balanceGasAreas(state) {
  let { target, got, shapes } = state;
  // các khối của khí đó (nhân cạnh với căn bậc hai của hệ số diện tích). Thu nhỏ không bao giờ gây chồng hình.
  let worst = Math.min(...Object.keys(target).map((g) => got[g] / target[g]));
  shapes.forEach((s) => {
    let k = Math.sqrt((worst * target[s.gas]) / got[s.gas]);
    if (k < 0.995) {
      if (s.r) s.r *= k;
      else {
        s.w *= k;
        s.h *= k;
      }
    }
  });
}

function styleFigureShapes(shapes) {
  // 5) Kiểu tô: chữ nhật CH4 có cái cam đặc, có cái chuyển màu; hướng chuyển màu ngẫu nhiên
  shapes.forEach((shape) => {
    shape.solid = shape.gas === "ch4" && seededRandom() < 0.35;
    shape.flip = seededRandom() < 0.5;
  });

  // 6) Khối to nhất của mỗi khí được ghi nhãn tên khí (như hình thiết kế)
  GASES.forEach((gas) => {
    let gasShapes = shapes.filter((shape) => shape.gas === gas.key);
    if (gasShapes.length) gasShapes.reduce((a, b) => (shapeArea(b) > shapeArea(a) ? b : a)).label = gas.label;
  });
}

// =====================================================================
//  VẼ HÌNH
// =====================================================================

// Tô 1 khối theo kiểu trong hình thiết kế:
//   CO2: xanh Aether → ngà, CH4: cam → ngà (hoặc cam đặc), N2O: xanh đêm → cobalt
function paintShape(context, shape) {
  context.save();
  context.translate(shape.x, shape.y);
  context.rotate(shape.a);

  let half = shape.r || shape.w / 2;
  let from = shape.flip ? half : -half;
  let grad = context.createLinearGradient(from, 0, -from, 0);
  if (shape.gas === "co2") {
    grad.addColorStop(0, COLOR_PALETTE.aether);
    grad.addColorStop(1, COLOR_PALETTE.ivory);
  } else if (shape.gas === "ch4") {
    grad.addColorStop(0, COLOR_PALETTE.orange);
    grad.addColorStop(1, COLOR_PALETTE.ivory);
  } else {
    grad.addColorStop(0, COLOR_PALETTE.midnight);
    grad.addColorStop(1, COLOR_PALETTE.cobalt);
  }
  context.fillStyle = shape.solid ? COLOR_PALETTE.orange : grad;

  context.beginPath();
  if (shape.type === "circle") {
    context.arc(0, 0, shape.r, 0, Math.PI * 2);
  } else if (shape.type === "half") {
    context.arc(0, 0, shape.r, Math.PI, Math.PI * 2);
    context.closePath();
  } else if (shape.type === "rect") {
    context.rect(-shape.w / 2, -shape.h / 2, shape.w, shape.h);
  } else {
    let r = shape.h / 2;
    let L = shape.w / 2 - r;
    context.moveTo(-L, -r);
    context.lineTo(L, -r);
    context.arc(L, 0, r, -Math.PI / 2, Math.PI / 2);
    context.lineTo(-L, r);
    context.arc(-L, 0, r, Math.PI / 2, Math.PI * 1.5);
  }
  context.fill();
  context.restore();
}

// Nhãn tên khí trên khối to nhất. Chữ luôn nằm ngang và cỡ ~11px trên màn hình, dù hình to hay nhỏ.
function paintGasLabel(context, shape, scaleNow, angleNow) {
  let minSide = shape.r ? shape.r * 2 : Math.min(shape.w, shape.h);
  if (minSide * scaleNow < 30) return; // khối quá nhỏ thì bỏ nhãn

  context.save();
  context.translate(shape.x, shape.y);
  if (shape.type === "half") context.rotate(shape.a); // nửa tròn: dời nhãn vào phần đặc của nó
  if (shape.type === "half") context.translate(0, -shape.r * 0.4);
  if (shape.type === "half") context.rotate(-shape.a);
  context.rotate(-angleNow); // trả lại góc xoay của cả hình → chữ đứng thẳng
  let size = 11 / scaleNow;
  context.font = `500 ${size}px ${FONT_TEXT}`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillStyle = shape.gas === "n2o" || shape.solid ? COLOR_PALETTE.ivory : COLOR_PALETTE.midnight;
  context.fillText(shape.label, 0, 0);
  context.restore();
}

// Vẽ cả hình trong toạ độ của file SVG gốc: khối trước, khung sau (khung đè lên khối)
function paintFigure(food, scaleNow, angleNow = 0) {
  let ctx = drawingContext;
  for (let s of food.shapes) paintShape(ctx, s);
  for (let [path, color] of food.paths) {
    ctx.fillStyle = color;
    ctx.fill(path);
  }
  for (let s of food.shapes) if (s.label) paintGasLabel(ctx, s, scaleNow, angleNow);
}

// Vẽ hình với tâm khung bao tại (x, y), phóng theo tỉ lệ s
function drawFigureAt(food, x, y, figureScale) {
  push();
  translate(x, y);
  scale(figureScale);
  translate(-food.cx, -food.cy);
  paintFigure(food, figureScale);
  pop();
}

// Viền nét đứt theo bao lồi của hình (dùng để đánh dấu lần đoán)
// Đường nét đứt ngang màu ngà
function dashedLine(x0, x1, y) {
  stroke(COLOR_PALETTE.ivory);
  strokeWeight(1.6);
  drawingContext.setLineDash([9, 7]);
  line(x0, y, x1, y);
  drawingContext.setLineDash([]);
  noStroke();
}

// =====================================================================
//  CHỮ VÀ SỐ
// =====================================================================
function canvasText(text, x, y, size, color, alignX = "left", alignY = "middle", weight = 400) {
  let context = drawingContext;
  context.font = `${weight} ${size}px ${FONT_TEXT}`;
  context.textAlign = alignX;
  context.textBaseline = alignY;
  context.fillStyle = color;
  context.fillText(text, x, y);
}

// Số dễ đọc: dưới 1 thì 2 chữ số thập phân, còn lại 1 chữ số
function fmt(value, digits) {
  let d = digits ?? (value < 1 ? 2 : 1);
  return value.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
}

function fmtTick(value) {
  if (value < 1) return fmt(value, value < 0.1 ? 2 : 1);
  return fmt(value, 0);
}

// "x lần" khi lớn hơn, "1/x" khi nhỏ hơn
function compareText(ratio, other) {
  if (ratio >= 1) return `${fmt(ratio, ratio < 10 ? 1 : 0)}× as much as ${other}`;
  return `about 1/${fmt(1 / ratio, 1 / ratio < 10 ? 1 : 0)} of ${other}`;
}

// Các mốc "đẹp" cho trục. Bỏ những mốc quá sát nhau hoặc quá sát số 0.
let NICE = [0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000];
function niceTicks(vMax, heightOf, minGap) {
  let out = [];
  let last = -1e9;
  for (let v of NICE) {
    if (v > vMax) break;
    let p = heightOf(v);
    if (p >= 16 && p - last >= minGap) {
      out.push(v);
      last = p;
    }
  }
  return out;
}

// Vẽ trục y: đường dọc mảnh, số bên trái, đơn vị ở trên cùng
function drawAxis(x, yBottom, yTop, ticks, heightOf) {
  stroke(244, 241, 236, 150);
  strokeWeight(1);
  line(x, yBottom, x, yTop);
  noStroke();
  let size = width < 700 ? 10 : 11;
  for (let v of ticks) canvasText(fmtTick(v), x - 9, yBottom - heightOf(v), size, COLOR_PALETTE.ivory, "right");
  canvasText("0", x - 9, yBottom, size, COLOR_PALETTE.ivory, "right");
  canvasText("kg CO₂e/kg", x + 4, yTop - 10, size - 1, COLOR_PALETTE.ivory, "left", "bottom");
}

// =====================================================================
//  MÀN 1: TRÒ CHƠI
// =====================================================================
// Diện tích thân trên màn hình = bodyArea × s². Diện tích tỉ lệ với lượng phát thải, nên:
//   phát thải đoán = ref.total × (bodyArea_bíẩn × s²) / (bodyArea_mẫu × sRef²)
function newGame() {
  // Chọn ngẫu nhiên 2 món chênh nhau ít nhất 1,4 lần (để câu hỏi không quá dễ đoán là "bằng nhau")
  let pairs = [];
  for (let a of FOOD_FIGURES) {
    for (let b of FOOD_FIGURES) {
      if (a === b) continue;
      let r = a.total / b.total;
      if (Math.max(r, 1 / r) >= 1.4) pairs.push([a, b]);
    }
  }
  let [referenceFood, mysteryFood] = random(pairs);

  // Xếp khối ngay cho 2 món của câu hỏi, các món khác xếp dần sau (không cần màn loading)
  ensureGenerated(referenceFood);
  ensureGenerated(mysteryFood);
  queueAllFigures([]);

  gameState = { referenceFood, mysteryFood, guessScale: 0, adjusted: false }; // adjusted: người chơi đã chỉnh kích thước chưa
  gamePhase = "guess";
  revealProgress = 0;
  dragging = null;
  showScreen("game");
  fillGameText();
  layoutGame();
  // Bắt đầu: món bí ẩn có cùng lượng phát thải với món mẫu
  gameState.guessScale = constrain(
    gameState.referenceScale * Math.sqrt(referenceFood.bodyArea / mysteryFood.bodyArea),
    gameState.minimumScale,
    gameState.maximumScale,
  );
}

function fillGameText() {
  if (gamePhase === "guess") {
    dom.title.removeClass("is-feedback");
    dom.title.html(
      `<span class="food">[${gameState.referenceFood.name}]</span> vs <span class="food">[${gameState.mysteryFood.name}]</span>`,
    );
    dom.sub.html(
      `Same weight, different climate cost. Guess how much greenhouse gas 1&nbsp;kg of ${FOOD_SHORT_NAMES[gameState.mysteryFood.id]} leaves behind.`,
    );
  } else {
    // Đã khoá: tiêu đề thành câu phản hồi, câu phụ cho biết đáp án
    dom.title.addClass("is-feedback");
    dom.title.html(gameState.feedback);
    dom.sub.html(
      `1&nbsp;kg of ${FOOD_SHORT_NAMES[gameState.mysteryFood.id]} puts out ${fmt(gameState.mysteryFood.total)}&nbsp;kg of greenhouse gas (CO₂e).`,
    );
  }
  // Lock in: đen lúc đầu, chuyển sang ngà khi người chơi đã chỉnh (xem style.css)
  if (gameState.adjusted) dom.lock.addClass("is-ready");
  else dom.lock.removeClass("is-ready");
  dom.lock.style("display", gamePhase === "guess" ? "" : "none");
  dom.explore.style("display", gamePhase === "reveal" ? "" : "none");
  dom.again.style("display", gamePhase === "reveal" ? "" : "none");
}

// Đánh dấu là người chơi đã chỉnh kích thước → nút Lock in đổi sang màu ngà
function markAdjusted() {
  if (gameState.adjusted) return;
  gameState.adjusted = true;
  dom.lock.addClass("is-ready");
}

function layoutGame() {
  let wide = width >= 700;
  let headBottom = dom.head.elt.getBoundingClientRect().bottom;
  let top = headBottom + (wide ? 34 : 26);
  // Khi nhúng trong trang thì chừa thêm đáy, để biểu đồ và nút nằm cao hơn
  let lift = window.self !== window.top ? height * 0.07 : 0;
  gameState.ground = height - (wide ? Math.max(110, height * 0.16) : 150) - lift;
  gameState.axisX = wide ? Math.max(64, width * 0.055) : 40;
  gameState.axisTop = top;

  let inner = width - gameState.axisX - 12;
  let boxW = inner * (wide ? 0.44 : 0.45);
  let boxH = gameState.ground - top;
  gameState.referenceX = gameState.axisX + inner * (wide ? 0.29 : 0.26);
  gameState.mysteryX = gameState.axisX + inner * (wide ? 0.75 : 0.76);

  let fit = (f) => Math.min(boxW / f.bbox[2], boxH / f.bbox[3]);
  // Kích thước thật của món bí ẩn = sRef × căn(mật độ bí ẩn / mật độ mẫu)
  let k = Math.sqrt(gameState.mysteryFood.density / gameState.referenceFood.density);
  gameState.referenceScale = Math.min(fit(gameState.referenceFood), fit(gameState.mysteryFood) / k) * 0.94; // để cả món mẫu lẫn đáp án đều vừa khung
  gameState.actualScale = gameState.referenceScale * k;
  gameState.maximumScale = fit(gameState.mysteryFood) * 1.02;
  gameState.minimumScale = Math.min(
    gameState.actualScale * 0.25,
    gameState.referenceScale * Math.sqrt(gameState.referenceFood.bodyArea / gameState.mysteryFood.bodyArea / 400),
  );
  if (gameState.guessScale)
    gameState.guessScale = constrain(gameState.guessScale, gameState.minimumScale, gameState.maximumScale);
}

// Phát thải tương ứng với tỉ lệ s của món bí ẩn
function valueAt(figureScale) {
  return (
    (gameState.referenceFood.total * (gameState.mysteryFood.bodyArea * figureScale * figureScale)) /
    (gameState.referenceFood.bodyArea * gameState.referenceScale * gameState.referenceScale)
  );
}

// Thước đo cho món bí ẩn: đỉnh hình cao h (tính từ mặt đất) <=> phát thải v
function heightFor(emissions) {
  return (
    gameState.mysteryFood.bbox[3] *
    gameState.referenceScale *
    Math.sqrt(
      (emissions * gameState.referenceFood.bodyArea) / (gameState.referenceFood.total * gameState.mysteryFood.bodyArea),
    )
  );
}

function handlePos(figureScale) {
  return {
    x: gameState.mysteryX + (gameState.mysteryFood.bbox[2] * figureScale) / 2,
    y: gameState.ground - gameState.mysteryFood.bbox[3] * figureScale,
  };
}

function handleR() {
  return Math.max(12, Math.min(18, width * 0.014));
}

function drawGame() {
  let { referenceFood, mysteryFood } = gameState;
  let currentScale = currentGameScale();
  drawGameAxis(referenceFood, mysteryFood, currentScale);
  drawGuessGuide(mysteryFood, currentScale);
  drawFigureAt(
    referenceFood,
    gameState.referenceX,
    gameState.ground - (referenceFood.bbox[3] * gameState.referenceScale) / 2,
    gameState.referenceScale,
  );
  drawFigureAt(
    mysteryFood,
    gameState.mysteryX,
    gameState.ground - (mysteryFood.bbox[3] * currentScale) / 2,
    currentScale,
  );
  if (gamePhase === "guess") drawHandle(currentScale);
  else {
    drawGuessResult(mysteryFood);
    cursor(ARROW);
  }
}

function currentGameScale() {
  // Kích thước hiện tại của món bí ẩn (đang kéo, hoặc đang chạy hoạt ảnh tới đáp án)
  let currentScale = gameState.guessScale;
  if (gamePhase === "reveal") {
    revealProgress = Math.min(1, revealProgress + deltaTime / 1200);
    let e = 1 - Math.pow(1 - revealProgress, 3); // chậm dần về cuối
    currentScale = Math.exp(lerp(Math.log(gameState.guessScale), Math.log(gameState.actualScale), e));
  }

  return currentScale;
}

function drawGameAxis(referenceFood, mysteryFood, currentScale) {
  // Trục y (thước đo cho món bí ẩn)
  let maximumHeight = gameState.ground - gameState.axisTop;
  let maximumValue = valueAt(maximumHeight / mysteryFood.bbox[3]);
  drawAxis(gameState.axisX, gameState.ground, gameState.axisTop, niceTicks(maximumValue, heightFor, 26), heightFor);

  // Mốc của món mẫu trên thước
  let referenceHeight = heightFor(referenceFood.total);
  let referenceY = gameState.ground - referenceHeight;
  if (referenceHeight < maximumHeight) {
    stroke(COLOR_PALETTE.ivory);
    strokeWeight(2);
    line(gameState.axisX - 5, referenceY, gameState.axisX + 5, referenceY);
    noStroke();
    // nếu sát đường nét đứt thì đẩy chữ xuống dưới vạch cho khỏi đè
    let guideScale = gamePhase === "reveal" ? gameState.guessScale : currentScale;
    let guideY = gameState.ground - mysteryFood.bbox[3] * guideScale;
    let refLabelY = Math.abs(guideY - referenceY) < 18 ? referenceY + 13 : referenceY;
    canvasText(
      `${referenceFood.name} ${fmt(referenceFood.total)}`,
      gameState.axisX + 10,
      refLabelY,
      11,
      "rgba(244,241,236,0.75)",
    );
  }
}

// Đầu phải của đường nét đứt: chừa 1 khoảng lề với mép màn hình (khoảng 3,5% bề ngang, tối thiểu 24px)
function guideRight() {
  return width - Math.max(24, width * 0.035);
}

function drawGuessGuide(mysteryFood, currentScale) {
  if (gamePhase === "guess") {
    // Đang đoán: đường nét đứt kéo dài từ trục tới gần mép phải (có chừa lề).
    let yTop = gameState.ground - mysteryFood.bbox[3] * currentScale;
    dashedLine(gameState.axisX, guideRight(), yTop);
    let labelY = yTop - 12;
    let label = `${fmt(valueAt(currentScale))} kg`;
    drawingContext.font = `600 13px ${FONT_TEXT}`;
    fill(2, 2, 2, 190); // nền tối mờ sau chữ để đọc được cả khi đè lên hình
    rect(gameState.axisX + 5, labelY - 10, drawingContext.measureText(label).width + 10, 20, 10);
    canvasText(label, gameState.axisX + 10, labelY, 13, COLOR_PALETTE.orange, "left", "middle", 600);
  } else {
    // Đã khoá: đường nét đứt ở lại mức đã đoán, món bí ẩn co/giãn về kích thước thật.
    // Đường đoán nằm phía sau các món ăn.
    let yGuess = gameState.ground - mysteryFood.bbox[3] * gameState.guessScale;
    dashedLine(gameState.axisX, guideRight(), yGuess);
  }
}

function drawGuessResult(mysteryFood) {
  // Đặt nhãn sát mép phải và vẽ sau hình để chữ luôn đọc được.
  let yGuess = gameState.ground - mysteryFood.bbox[3] * gameState.guessScale;
  let label = `Your guess: ${fmt(gameState.guessedEmissions)} kg · ${gameState.accuracy}% accurate`;
  drawingContext.font = `500 12px ${FONT_TEXT}`;
  let textWidth = drawingContext.measureText(label).width;
  let labelRight = guideRight(); // thẳng hàng với đầu phải của đường nét đứt
  fill(2, 2, 2, 220);
  rect(labelRight - textWidth - 6, yGuess - 22, textWidth + 12, 18, 9);
  canvasText(label, labelRight, yGuess - 13, 12, COLOR_PALETTE.ivory, "right", "middle", 500);
}

// Nút kéo ở góc trên bên phải của món bí ẩn
function drawHandle(figureScale) {
  let handle = handlePos(figureScale);
  let radius = handleR();
  let hot = dragging || dist(mouseX, mouseY, handle.x, handle.y) < radius + 8;

  if (hot) {
    // đang chạm vào: hiện khung bao nét đứt để thấy rõ đang phóng cái gì
    noFill();
    stroke(253, 78, 23, 180);
    strokeWeight(1.2);
    drawingContext.setLineDash([4, 5]);
    rect(
      gameState.mysteryX - (gameState.mysteryFood.bbox[2] * figureScale) / 2,
      gameState.ground - gameState.mysteryFood.bbox[3] * figureScale,
      gameState.mysteryFood.bbox[2] * figureScale,
      gameState.mysteryFood.bbox[3] * figureScale,
    );
    drawingContext.setLineDash([]);
  }

  noStroke();
  fill(COLOR_PALETTE.orange);
  circle(handle.x, handle.y, (hot ? 2.3 : 2) * radius);
  // 2 mũi tên chéo
  stroke(COLOR_PALETTE.ivory);
  strokeWeight(2);
  let a = radius * 0.42;
  line(handle.x - a, handle.y + a, handle.x + a, handle.y - a);
  line(handle.x + a, handle.y - a, handle.x + a * 0.1, handle.y - a);
  line(handle.x + a, handle.y - a, handle.x + a, handle.y - a * 0.1);
  line(handle.x - a, handle.y + a, handle.x - a * 0.1, handle.y + a);
  line(handle.x - a, handle.y + a, handle.x - a, handle.y + a * 0.1);
  noStroke();

  if (dragging) cursor("grabbing");
  else if (hot) cursor("nesw-resize");
  else if (overMystery(figureScale)) cursor("grab");
  else cursor(ARROW);
}

function overMystery(figureScale) {
  let figureWidth = gameState.mysteryFood.bbox[2] * figureScale;
  let figureHeight = gameState.mysteryFood.bbox[3] * figureScale;
  return (
    Math.abs(mouseX - gameState.mysteryX) < Math.max(figureWidth / 2, 24) &&
    mouseY < gameState.ground &&
    mouseY > gameState.ground - Math.max(figureHeight, 48)
  );
}

function lockGuess() {
  if (screen !== "game" || gamePhase !== "guess") return;
  gameState.guessedEmissions = valueAt(gameState.guessScale);
  // Độ chính xác: đoán đúng = 100%, lệch 5 lần (to hơn hay nhỏ hơn) trở lên = 0%
  gameState.accuracy = Math.round(
    100 * Math.max(0, 1 - Math.abs(Math.log(gameState.guessedEmissions / gameState.mysteryFood.total)) / Math.log(5)),
  );
  // Chọn ngẫu nhiên 1 câu phản hồi trong mức tương ứng
  let tier = FEEDBACK.find((t) => gameState.accuracy >= t.min);
  gameState.feedback = random(tier.lines);
  gamePhase = "reveal";
  revealProgress = 0;
  dragging = null;
  fillGameText();
  layoutGame(); // tiêu đề đổi chữ → chiều cao phần đầu có thể đổi
}

// =====================================================================
//  MÀN 2: KHÁM PHÁ (chia đôi)
// =====================================================================
function enterExplore() {
  showScreen("explore");
  cursor(ARROW);
  hideCard();
  if (physics) physics.stop();
  heatDrips = [];
  heatSpots = [];
  released = 0;
  reportHeat();
  pressInfo = null;
  touchPicked = null;
  exploreState.spawnQueue = [];

  layoutExplore();
  buildPicture();

  // Vùng rơi = nửa trái (máy tính) hoặc nửa trên (điện thoại)
  physics = new GravityFall(exploreState.area);
  physics.init(canvasElement);

  // Thứ tự rơi ngẫu nhiên. Món nào rơi trước thì xếp khối trước.
  exploreState.dropQueue = shuffle(FOOD_FIGURES.slice());
  exploreState.dropIndex = 0;
  exploreState.lastDrop = -1e9;
  queueAllFigures(exploreState.dropQueue.slice());
}

function layoutExplore() {
  let wide = width >= 700;
  let headBottom = dom.exploreHead.elt.getBoundingClientRect().bottom;
  let m = wide ? Math.max(24, width * 0.03) : 16; // lề
  let axisX = wide ? Math.max(58, width * 0.045) : 36;
  let legendH = 76; // chỗ cho thanh màu và chú thích nhiệt độ

  if (wide) {
    // Trái: vùng rơi | Phải: tranh
    let picX = width / 2 + m / 2;
    exploreState.pic = { x: picX, y: headBottom + 22, w: width - picX - m, h: height - headBottom - 22 - legendH - m };
    exploreState.area = { x: axisX, y: headBottom + 30, w: width / 2 - axisX - m, h: height - headBottom - 30 - m };
  } else {
    // Điện thoại: tranh ở dưới, vùng rơi ở trên
    let picH = Math.round(height * 0.3);
    exploreState.pic = { x: m, y: height - picH - legendH, w: width - 2 * m, h: picH };
    exploreState.area = {
      x: axisX,
      y: headBottom + 24,
      w: width - axisX - m,
      h: exploreState.pic.y - headBottom - 24 - 22,
    };
  }

  // Tỉ lệ: diện tích thân của mỗi hình = c² × phát thải, chọn c để cả nhóm chiếm EXPLORE_FILL vùng rơi
  let a = exploreState.area;
  let sum = FOOD_FIGURES.reduce((acc, f) => acc + f.hullArea * f.density, 0);
  let c = Math.sqrt((EXPLORE_FILL * a.w * a.h) / sum);
  // Bò to nhất: không cho rộng quá 96% hoặc cao quá 72% vùng rơi
  let beef = FOOD_FIGURES.reduce((x, f) => (f.total > x.total ? f : x));
  c = Math.min(
    c,
    (0.96 * a.w) / (beef.bbox[2] * Math.sqrt(beef.density)),
    (0.72 * a.h) / (beef.bbox[3] * Math.sqrt(beef.density)),
  );
  FOOD_FIGURES.forEach((f) => (f.sExp = c * Math.sqrt(f.density)));
  exploreState.u = c; // cạnh (px) của hình vuông có diện tích bằng 1 kg CO2e

  // Hạt bung ra: MỌI hạt cùng diện tích (pA), món nào phát thải nhiều thì ra nhiều hạt hơn chứ không ra hạt to hơn
  let totalParticles = FOOD_FIGURES.reduce((acc, f) => acc + particleCount(f), 0);
  exploreState.pA = constrain((PARTICLE_FILL * a.w * a.h) / totalParticles, 500, 3200);
}

// Số hạt của 1 món: tăng theo phát thải nhưng nén lại (mũ 0,6) để món nhỏ vẫn có vài hạt, bò không ra quá nhiều
function particleCount(food) {
  return Math.round(PARTICLE_BASE + PARTICLES_PER_EMISSION * Math.pow(Math.max(food.total, 0), 0.6));
}

// Thả từng món một, cách nhau DROP_EVERY mili giây, từ ngay trên mép vùng rơi (giống gravityfall cũ:
// vật xuất hiện sát mép trên nên rơi quãng ngắn, chạm đất nhẹ nhàng thay vì lao từ trên cao xuống).
function dropNextFigure() {
  if (exploreState.dropIndex >= exploreState.dropQueue.length || millis() - exploreState.lastDrop < DROP_EVERY) return;
  let food = exploreState.dropQueue[exploreState.dropIndex];
  ensureGenerated(food);
  // Nới bao va chạm vô hình để các món không dính sát nhau khi xếp chồng.
  let padding = width < 700 ? 4 : 7;
  let size = Math.max(food.bbox[2], food.bbox[3]) * food.sExp + 2 * padding;
  let spawnPoint = physics.getSpawnPoint(size, exploreState.dropIndex, exploreState.dropQueue.length);
  let halfW = Math.max(...food.hull.map(([x]) => Math.abs(x - food.hx))) * food.sExp;
  let halfH = Math.max(...food.hull.map(([, y]) => Math.abs(y - food.hy))) * food.sExp;
  let scaleX = 1 + padding / Math.max(halfW, 1);
  let scaleY = 1 + padding / Math.max(halfH, 1);
  let vertices = food.hull.map(([x, y]) => ({
    x: (x - food.hx) * food.sExp * scaleX,
    y: (y - food.hy) * food.sExp * scaleY,
  }));
  // Chỗ thả còn vướng món vừa rơi thì chờ thêm (tối đa 3 giây), tránh 2 hình đè lên nhau lúc xuất hiện
  let bounds = {
    min: { x: spawnPoint.x - size / 2, y: spawnPoint.y - size / 2 },
    max: { x: spawnPoint.x + size / 2, y: spawnPoint.y + size / 2 },
  };
  if (Matter.Query.region(physics.bodies, bounds).length && millis() - exploreState.lastDrop < 3000) return;
  physics.addFigure(food, vertices, spawnPoint.x, spawnPoint.y);
  exploreState.dropIndex++;
  exploreState.lastDrop = millis();
}

// Chú thích hình: tròn = CO2, chữ nhật = CH4, viên thuốc = N2O. Góc trên phải của phần bên trái, cùng hàng với "kg CO₂e/kg".
function drawGasLegend() {
  let area = exploreState.area;
  let context = drawingContext;
  let size = width < 700 ? 10 : 11;
  let items = [
    { gas: "co2", label: "CO₂", full: "CO₂ carbon dioxide", shape: { type: "circle", r: 6 }, iw: 12 },
    { gas: "ch4", label: "CH₄", full: "CH₄ methane", shape: { type: "rect", w: 15, h: 9 }, iw: 15 },
    { gas: "n2o", label: "N₂O", full: "N₂O nitrous oxide", shape: { type: "pill", w: 17, h: 8 }, iw: 17 },
  ];
  let gap = 12;
  let pad = 6;
  const measure = (full) => {
    context.font = `400 ${size}px ${FONT_TEXT}`;
    items.forEach((it) => {
      it.text = full ? it.full : it.label;
      it.w = it.iw + pad + context.measureText(it.text).width;
    });
    return items.reduce((acc, it) => acc + it.w, 0) + gap * (items.length - 1);
  };
  // Để trống chỗ cho nhãn đơn vị của trục; màn hình hẹp dùng ký hiệu ngắn.
  context.font = `400 ${size - 1}px ${FONT_TEXT}`;
  const available = area.w - context.measureText("kg CO₂e/kg").width - 16;
  if (measure(width >= 700) > available) measure(false);
  let x = area.x + area.w - items.reduce((acc, it) => acc + it.w, 0) - gap * (items.length - 1);
  let y = area.y - 16; // cùng hàng với nhãn trục
  for (let it of items) {
    paintShape(context, { ...it.shape, gas: it.gas, x: x + it.iw / 2, y, a: 0, solid: false, flip: false });
    canvasText(it.text, x + it.iw + pad, y, size, COLOR_PALETTE.ivory, "left", "middle");
    x += it.w + gap;
  }
}

function drawExplore() {
  dropNextFigure();
  spawnParticles();
  dripHeat();
  updatePicture();
  drawPicture();
  reportWaves();
  drawHeatLegend();
  drawExploreAxis();
  physics.rescueEscaped();
  drawFallenPieces();
  drawRemainingFoods();
  drawGasLegend();
  drawExploreHover();
}

function drawExploreAxis() {
  // Trục y: hình vuông cao bao nhiêu thì có diện tích của bấy nhiêu kg CO2e
  let area = exploreState.area;
  let yBottom = area.y + area.h;
  let heightOf = (v) => exploreState.u * Math.sqrt(v);
  // Món cao nhất là bò (~100 kg), nên chỉ ghi số tới 200 cho đỡ rối
  let maximumValue = Math.min(200, (area.h / exploreState.u) ** 2);
  drawAxis(area.x, yBottom, area.y, niceTicks(maximumValue, heightOf, 26), heightOf);
}

function drawFallenPieces() {
  // Các khối đã bung ra (vẽ trước, nằm dưới các món còn nguyên)
  for (let b of physics.pieces) {
    push();
    translate(b.position.x, b.position.y);
    rotate(b.angle);
    translate(-b.pieceC.x, -b.pieceC.y);
    scale(b.pieceScale);
    paintShape(drawingContext, b.piece);
    pop();
  }
}

function drawRemainingFoods() {
  // Các món còn nguyên
  for (let b of physics.bodies) {
    let f = b.fig;
    ensureGenerated(f);
    push();
    translate(b.position.x, b.position.y);
    rotate(b.angle);
    scale(f.sExp);
    translate(-f.hx, -f.hy);
    paintFigure(f, f.sExp, b.angle);
    pop();
  }
}

function drawExploreHover() {
  // Thẻ thông tin khi rê chuột (không hiện khi đang kéo)
  if (!usingTouch) {
    let hoveredFood = mouseIsPressed ? null : physics.bodyAt(mouseX, mouseY);
    if (hoveredFood) {
      showCard(hoveredFood.fig, mouseX, mouseY);
      cursor("pointer");
    } else {
      hideCard();
      cursor(mouseIsPressed ? "grabbing" : ARROW);
    }
  }
}

// Bấm (không kéo) vào 1 món → khung biến mất, các hạt bung ra và rơi xuống thành 1 "bể".
// Mọi hạt có cùng diện tích (exploreState.pA). Món phát thải nhiều thì ra NHIỀU hạt hơn (bò nhiều nhất),
// số hạt của từng khí chia theo đúng tỉ lệ CO2 / CH4 / N2O của món đó.
function explode(body) {
  let food = body.fig;
  physics.removeBody(body);
  tellHost({ type: "et-sfx", name: "drop" });
  released += food.total;
  reportHeat();
  let specs = makeParticleSpecs(splitParticleGases(food));
  queueParticleBurst(body, food, specs);
  addFoodHeatSpot(food);
}

function splitParticleGases(food) {
  // 1) Chia số hạt cho từng khí (làm tròn theo phần dư lớn nhất để tổng đúng bằng số hạt cần)
  let n = particleCount(food);
  let gases = GASES.filter((g) => food.gas[g.key] / food.total > 0.003);
  let gasSum = gases.reduce((acc, g) => acc + food.gas[g.key], 0);
  let split = gases.map((g) => ({ g, exact: (n * food.gas[g.key]) / gasSum }));
  split.forEach((c) => (c.n = Math.floor(c.exact)));
  let left = n - split.reduce((acc, c) => acc + c.n, 0);
  split.sort((x, y) => y.exact - y.n - (x.exact - x.n));
  for (let i = 0; i < left; i++) split[i % split.length].n++;

  return split;
}

function makeParticleSpecs(split) {
  // 2) Tạo hạt: cùng diện tích, khác dáng theo khí (tròn / chữ nhật / viên thuốc)
  let specs = [];
  for (let c of split) {
    for (let i = 0; i < c.n; i++) {
      let particle = { area: 1 };
      if (c.g.key === "co2") particle.type = random() < 0.15 ? "half" : "circle";
      else if (c.g.key === "ch4") {
        particle.type = "rect";
        particle.ratio = random(1.3, 3);
      } else {
        particle.type = "pill";
        particle.ratio = random(2, 3.4);
      }
      let shape = shapeFromPiece(particle, exploreState.pA);
      Object.assign(shape, {
        gas: c.g.key,
        x: 0,
        y: 0,
        a: 0,
        solid: c.g.key === "ch4" && random() < 0.35,
        flip: random() < 0.5,
      });
      specs.push(shape);
    }
  }

  return specs;
}

function queueParticleBurst(body, food, specs) {
  let figureScale = food.sExp;
  let cosAngle = Math.cos(body.angle),
    sinAngle = Math.sin(body.angle);
  let particleSize = Math.sqrt(exploreState.pA);
  // 3) Mỗi hạt xuất hiện ở 1 chỗ ngẫu nhiên trong thân món ăn (lấy từ vị trí các khối bên trong), rồi bung ra ngoài.
  //    Hạt được xếp hàng và thả dần vài hạt mỗi khung hình (xem spawnParticles) để không đè nhau lúc xuất hiện.
  ensureGenerated(food);
  shuffle(specs, true).forEach((s) => {
    let o = random(food.shapes);
    let lx = (o.x - food.hx) * figureScale + random(-particleSize * 0.4, particleSize * 0.4);
    let ly = (o.y - food.hy) * figureScale + random(-particleSize * 0.4, particleSize * 0.4);
    let ox = body.position.x + lx * cosAngle - ly * sinAngle;
    let oy = body.position.y + lx * sinAngle + ly * cosAngle;
    // Bắn thành một chùm hướng lên, rồi để trọng lực kéo các hạt rơi xuống.
    let vx = constrain(body.velocity.x * 0.3 + (ox - body.position.x) * 0.025 + random(-2, 2), -4, 4);
    let vy = -random(7, 11);
    exploreState.spawnQueue.push({ s, x: ox, y: oy, vx, vy });
  });
}

function addFoodHeatSpot(food) {
  // Mỗi món tạo một đốm hữu cơ; món phát thải nhiều có đốm lớn hơn.
  let p = exploreState.pic;
  let largest = Math.max(...FOOD_FIGURES.map((fig) => fig.total));
  let radius = Math.min(p.w, p.h) * (0.09 + 0.1 * Math.sqrt(food.total / largest));
  let spot = {
    x: random(p.x + radius, p.x + p.w - radius),
    y: random(p.y + radius, p.y + p.h - radius),
    radius,
    progress: 0,
    angle: random(-0.5, 0.5),
    stretch: random(0.85, 1.15),
    // Các nhánh mọc từ nhiều vị trí dọc thân, đầu tròn như hình tham khảo.
    branches: [
      { x0: 0, y0: 0.65, x1: 0, y1: -0.9, r: 0.23 },
      ...[-1, 1].flatMap((side) =>
        [0, 1, 2].map((i) => ({
          x0: 0,
          y0: 0.42 - i * 0.32,
          x1: side * random(0.55, 0.9),
          y1: -0.2 - i * 0.31 - random(0.05, 0.22),
          r: random(0.11, 0.16),
        })),
      ),
    ],
  };
  heatSpots.push(spot);
  tellHost({ type: "et-red", size: Math.sqrt(food.total / largest) }); // mảng đỏ bắt đầu loang
  heatDrips.push({
    x: spot.x,
    y: spot.y,
    spot,
    left: food.total, // số kg còn phải "nhỏ" vào tranh
    rate: food.total / 1500, // phân bổ trong khoảng 1,5 giây
  });
}

// Mỗi khung hình thả vài hạt trong hàng đợi vào thế giới vật lý (bò nhiều hạt thì bung ra trong ~0,4 giây)
function spawnParticles() {
  let q = exploreState.spawnQueue;
  if (!q || q.length === 0) return;
  let count = Math.max(4, Math.ceil(q.length / 12.5));
  for (let i = 0; i < count && q.length; i++) {
    let it = q.shift();
    let piece = makePieceBody(it.s, 1, it.x, it.y, random(TWO_PI));
    if (!piece) continue;
    Matter.Body.setVelocity(piece, { x: it.vx, y: it.vy });
    Matter.Body.setAngularVelocity(piece, random(-0.08, 0.08));
    physics.addPiece(piece);
  }
}

// Tạo vật thể Matter.js cho 1 khối. Toạ độ (ox, oy) là tâm hình học của khối, góc ang.
function makePieceBody(shape, shapeScale, originX, originY, angle) {
  let options = physics.getPieceOptions();
  let body;
  let c = { x: 0, y: 0 }; // độ lệch giữa tâm hình học và trọng tâm (chỉ nửa hình tròn mới lệch)

  if (shape.type === "circle") {
    if (shape.r * shapeScale < 1) return null; // khối quá nhỏ (dưới 1px) thì bỏ
    body = Matter.Bodies.circle(originX, originY, shape.r * shapeScale, options);
  } else if (shape.type === "rect") {
    if (Math.min(shape.w, shape.h) * shapeScale < 1) return null;
    body = Matter.Bodies.rectangle(originX, originY, shape.w * shapeScale, shape.h * shapeScale, options);
  } else if (shape.type === "pill") {
    if (shape.h * shapeScale < 1) return null;
    // viên thuốc = chữ nhật bo tròn 2 đầu (chamfer = nửa chiều cao)
    body = Matter.Bodies.rectangle(originX, originY, shape.w * shapeScale, shape.h * shapeScale, {
      ...options,
      chamfer: { radius: shape.h * shapeScale * 0.49 },
    });
  } else {
    let R = shape.r * shapeScale;
    if (R < 1.5) return null;
    // nửa hình tròn: các đỉnh dọc theo cung trên, trọng tâm nằm cách đường kính 4R/(3π)
    let verts = buildArray(13, (k) => ({
      x: R * Math.cos(Math.PI + (Math.PI * k) / 12),
      y: R * Math.sin(Math.PI + (Math.PI * k) / 12),
    }));
    c = { x: 0, y: (-4 * R) / (3 * Math.PI) };
    // Matter đặt vật quanh trọng tâm → dời vị trí đi đúng bằng độ lệch đó (đã xoay theo góc)
    let px = originX + c.x * Math.cos(angle) - c.y * Math.sin(angle);
    let py = originY + c.x * Math.sin(angle) + c.y * Math.cos(angle);
    body = Matter.Bodies.fromVertices(px, py, [verts], options);
  }
  Matter.Body.setAngle(body, angle);

  // Lưu cách vẽ: bản sao của khối đặt tại gốc toạ độ, không xoay (góc đã nằm trong vật thể)
  body.piece = { ...shape, x: 0, y: 0, a: 0 };
  body.pieceScale = shapeScale;
  body.pieceC = c;
  return body;
}

// Mỗi khung hình "nhỏ" 1 phần nhiệt vào quanh điểm nóng → tranh tự đổi màu dần, không cần hạt bay sang
function dripHeat() {
  for (let d of heatDrips) {
    let kg = Math.min(d.left, d.rate * deltaTime);
    d.left -= kg;
    d.spot.progress = Math.min(1, d.spot.progress + deltaTime / 1500);
    addHeat(d.x, d.y, kg);
  }
  heatDrips = heatDrips.filter((d) => d.left > 1e-6);
}

// =====================================================================
//  TRANH PIXEL (dựa trên code học trên lớp: buildArray, class có randomize(), funkyColumn)
// =====================================================================

// Tạo mảng n phần tử, mỗi phần tử do hàm fn tạo ra (giống buildArray trên lớp)
function buildArray(n, fn) {
  let arr = [];
  for (let i = 0; i < n; i++) arr.push(fn(i));
  return arr;
}

// Mỗi dải dọc có "công thức màu" riêng, giống class HSBColor trên lớp:
// thay vì lưu màu HSB, ở đây lưu các mốc trên dải nóng → lạnh (0 = lạnh, 1 = nóng).
class HeatColumn {
  constructor() {
    this.randomize();
  }

  randomize() {
    // 5 mốc từ trên xuống dưới, cố ý chọn ở 2 đầu (rất lạnh hoặc rất nóng) để dải màu tương phản như hình mẫu
    this.stops = buildArray(5, () => (random() < 0.5 ? random(0, 0.35) : random(0.62, 1)));
    this.phase = random(TWO_PI); // lệch pha để các dải không lượn giống hệt nhau
    this.speed = random(0.006, 0.018); // tốc độ "lượn" lên xuống
  }

  // Giá trị 0–1 tại vị trí pos (0 = đỉnh, 1 = đáy)
  valueAt(pos) {
    let i = constrain(pos, 0, 1) * (this.stops.length - 1);
    let i0 = Math.floor(i);
    let i1 = Math.min(i0 + 1, this.stops.length - 1);
    let t = i - i0;
    t = t * t * (3 - 2 * t); // smoothstep: chuyển màu mềm hơn lerp thường
    return lerp(this.stops[i0], this.stops[i1], t);
  }
}

function buildPicture() {
  randomSeed(SEED);
  let p = exploreState.pic;
  let cols = PICTURE_BANDS * SQUARES_PER_BAND;
  let S = Math.floor(p.w / cols); // cạnh mỗi ô vuông
  p.S = S;
  p.cols = cols;
  p.rows = Math.floor(p.h / S);
  // căn tranh vào giữa vùng dành cho nó
  p.x += (p.w - cols * S) / 2;
  p.w = cols * S;
  p.h = p.rows * S;

  columns = buildArray(PICTURE_BANDS, () => new HeatColumn());
  heat = new Float32Array(p.cols * p.rows);
  heatNext = new Float32Array(p.cols * p.rows);
}

// AI HELPED: tính sẵn 256 màu dọc theo HEAT_RAMP (lerpColor giữa 2 mốc kề nhau) và lưu dạng chuỗi "rgb(...)".
// Mỗi khung hình phải tô vài nghìn ô, tra bảng có sẵn nhanh hơn nhiều so với gọi lerpColor/fill cho từng ô.
function buildRampLUT() {
  let ramp = HEAT_RAMP.map((h) => color(h));
  heatColorLookup = buildArray(256, (i) => {
    let t = (i / 255) * (ramp.length - 1);
    let k = Math.min(Math.floor(t), ramp.length - 2);
    let c = lerpColor(ramp[k], ramp[k + 1], t - k);
    return `rgb(${red(c)},${green(c)},${blue(c)})`;
  });
}

// Hạt chạm vào tranh → cộng nhiệt quanh điểm đó (dạng chuông, bán kính 2 ô)
function addHeat(x, y, kg) {
  let picture = exploreState.pic;
  let centerX = Math.floor((x - picture.x) / picture.S);
  let centerY = Math.floor((y - picture.y) / picture.S);
  // Thả hết 12 món (TOTAL_EMISSIONS kg) thì nhiệt trung bình của tranh = 1 (nóng hẳn)
  let amount = (kg / TOTAL_EMISSIONS) * picture.cols * picture.rows;
  let weights = [];
  let sum = 0;
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      let w = Math.exp(-(dx * dx + dy * dy) / 2);
      weights.push([dx, dy, w]);
      sum += w;
    }
  }
  for (let [dx, dy, w] of weights) {
    let gx = constrain(centerX + dx, 0, picture.cols - 1);
    let gy = constrain(centerY + dy, 0, picture.rows - 1);
    heat[gy * picture.cols + gx] += (amount * w) / sum;
  }
}

// nên điểm nóng loang dần ra như bản đồ nhiệt. Tổng nhiệt được giữ nguyên (ở mép thì "phản xạ" lại).
function updatePicture() {
  let picture = exploreState.pic;
  let columnCount = picture.cols;
  let rowCount = picture.rows;
  let diffusion = 1 - Math.pow(0.88, Math.min(deltaTime, 100) / (1000 / 60));
  for (let y = 0; y < rowCount; y++) {
    for (let x = 0; x < columnCount; x++) {
      let i = y * columnCount + x;
      let left = heat[y * columnCount + Math.max(0, x - 1)];
      let right = heat[y * columnCount + Math.min(columnCount - 1, x + 1)];
      let up = heat[Math.max(0, y - 1) * columnCount + x];
      let down = heat[Math.min(rowCount - 1, y + 1) * columnCount + x];
      heatNext[i] = heat[i] + diffusion * ((left + right + up + down) / 4 - heat[i]);
    }
  }
  [heat, heatNext] = [heatNext, heat];
}

// Vẽ cả tranh: từng dải dọc, mỗi dải vẽ bằng funkyColumn
function drawPicture() {
  let picture = exploreState.pic;
  for (let b = 0; b < PICTURE_BANDS; b++) {
    for (let j = 0; j < SQUARES_PER_BAND; j++) {
      funkyColumn(columns[b], b * SQUARES_PER_BAND + j, j);
    }
  }
  // viền mảnh quanh tranh
  noFill();
  stroke(244, 241, 236, 60);
  strokeWeight(1);
  rect(picture.x - 0.5, picture.y - 0.5, picture.w + 1, picture.h + 1);
  noStroke();
}

// 1 cột ô vuông. Giống funkyColumn trên lớp: vòng lặp vẽ rect chồng từ trên xuống,
// màu lượn lên xuống theo thời gian.
function funkyColumn(column, x, subColumn) {
  let picture = exploreState.pic;
  let context = drawingContext;
  // Mỗi cột con lệch pha 1 chút → mép màu thành bậc thang kiểu pixel
  let wave = Math.sin((millis() / (1000 / 60)) * column.speed + column.phase + subColumn * 0.45) * 0.09;
  for (let y = 0; y < picture.rows; y++) {
    let v = column.valueAt(y / (picture.rows - 1) + wave);
    let h = Math.min(1, heat[y * picture.cols + x]);
    h = h * (2 - h); // nóng lên nhanh lúc đầu, chậm dần về sau
    // Lạnh: chỉ dùng nửa lạnh của dải màu (đen → xanh). Nóng: dịch lên nửa nóng (ngà → đào → cam).
    let t = lerp(v * 0.52, 0.36 + v * 0.64, h);
    // Lõi cam và quầng chuyển màu mềm vẫn giữ dạng lưới pixel của bức tranh.
    let px = picture.x + (x + 0.5) * picture.S;
    let py = picture.y + (y + 0.5) * picture.S;
    for (let spot of heatSpots) {
      let growth = 1 - Math.pow(1 - spot.progress, 3);
      let radius = spot.radius * growth;
      if (radius <= 0) continue;
      let dx = px - spot.x;
      // Dùng cùng sóng với dải nền để đốm cam chuyển động và biến dạng theo tranh.
      let dy = py + wave * picture.h - spot.y;
      if (Math.abs(dx) > radius * 2 || Math.abs(dy) > radius * 2) continue;
      let cs = Math.cos(spot.angle),
        sn = Math.sin(spot.angle);
      let u = (dx * cs + dy * sn) / (radius * spot.stretch);
      let v = ((-dx * sn + dy * cs) * spot.stretch) / radius;
      let edge = 0;
      for (let branch of spot.branches) {
        let bx = branch.x1 - branch.x0,
          by = branch.y1 - branch.y0;
        let along = constrain(((u - branch.x0) * bx + (v - branch.y0) * by) / (bx * bx + by * by), 0, 1);
        let d = Math.hypot(u - branch.x0 - along * bx, v - branch.y0 - along * by);
        let softness = constrain((branch.r + 0.12 - d) / 0.16, 0, 1);
        softness = softness * softness * (3 - 2 * softness);
        edge = Math.max(edge, softness);
      }
      t = lerp(t, 1, edge * growth);
    }
    context.fillStyle = heatColorLookup[Math.round(t * 255)];
    context.fillRect(picture.x + x * picture.S, picture.y + y * picture.S, picture.S - 1, picture.S - 1); // trừ 1px để thấy rõ từng ô vuông
  }
}

// Thanh màu và thang nhiệt độ minh họa theo tiến trình chơi, không phải dự báo.
function drawHeatLegend() {
  let picture = exploreState.pic;
  let y = picture.y + picture.h + 16;
  let context = drawingContext;
  let grad = context.createLinearGradient(picture.x, 0, picture.x + picture.w, 0);
  // thanh màu theo đúng cách tô của tranh: trái = lạnh, phải = nóng
  HEAT_RAMP.forEach((c, i) => grad.addColorStop(i / (HEAT_RAMP.length - 1), c));
  context.fillStyle = grad;
  context.fillRect(picture.x, y, picture.w, 6);

  // vạch đánh dấu mức đã thả
  let share = released / TOTAL_EMISSIONS;
  let mx = picture.x + picture.w * share;
  stroke(COLOR_PALETTE.ivory);
  strokeWeight(2);
  line(mx, y - 4, mx, y + 10);
  noStroke();

  let size = width < 700 ? 10 : 11;
  canvasText("Cooler", picture.x, y + 20, size, "rgba(244,241,236,0.7)", "left");
  canvasText("Hotter", picture.x + picture.w, y + 20, size, "rgba(244,241,236,0.7)", "right");
  canvasText(
    `Future warming: +${(2 * constrain(share, 0, 1)).toFixed(2)}°C`,
    picture.x + picture.w / 2,
    y + 20,
    size,
    COLOR_PALETTE.ivory,
    "center",
  );
  canvasText(
    "Illustration · not a forecast",
    picture.x + picture.w / 2,
    y + 36,
    Math.max(9, size - 1),
    "rgba(244,241,236,0.7)",
    "center",
  );
}

// =====================================================================
//  THẺ THÔNG TIN (HTML)
// =====================================================================
let cardFig = null;

function showCard(food, x, y) {
  if (cardFig !== food) {
    fillCard(food);
    cardFig = food;
  }
  dom.card.removeClass("is-hidden");
  // đặt thẻ cạnh con trỏ, lật sang trái/lên trên nếu tràn màn hình
  let w = dom.card.elt.offsetWidth;
  let h = dom.card.elt.offsetHeight;
  let cx = x + 18 + w > width - 8 ? x - w - 18 : x + 18;
  let cy = y + 18 + h > height - 8 ? y - h - 18 : y + 18;
  dom.card.position(constrain(cx, 8, width - w - 8), constrain(cy, 8, height - h - 8));
}

function hideCard() {
  dom.card.addClass("is-hidden");
}

function fillCard(food) {
  dom.cardName.html(food.name);

  // Tỉ lệ khí (khớp với diện tích các khối trong hình)
  let parts = GASES.map((g) => ({ g, v: Math.max(0, food.gas[g.key]) }));
  let sum = parts.reduce((a, o) => a + o.v, 0);
  dom.cardGas.html(
    parts
      .filter((o) => o.v / sum > 0.004)
      .map(
        (o) => `<span class="gas-pair">${Math.round((100 * o.v) / sum)}% <span class="gas">${o.g.label}</span></span>`,
      )
      .join(""),
  );

  dom.cardNote.html(NOTES[food.id]);
  dom.cardTotal.html(fmt(food.total));

  // Hai cột "Where it comes from": cột màu = các khâu, cột tối = phần bị thất thoát.
  // Hai cột dùng chung 1 thang đo để so sánh được chiều cao.
  let groups = STAGE_GROUPS.map((g) => ({ ...g, v: g.keys.reduce((a, k) => a + (food.stages[k] || 0), 0) }));
  let loss = food.stages.losses || 0;
  let positive = groups.filter((g) => g.v > 0);
  let stackTotal = positive.reduce((a, g) => a + g.v, 0);
  let scaleMax = Math.max(stackTotal, loss);

  dom.cardBarStages.html("");
  positive.forEach((g) => {
    let seg = createDiv("").class("seg").parent(dom.cardBarStages);
    seg.style("height", `${(100 * g.v) / scaleMax}%`);
    seg.style("background", g.color);
  });
  dom.cardBarLoss.style("height", `${(100 * loss) / scaleMax}%`);

  // Chú thích màu kèm % trên tổng phát thải
  let pct = (v) => `${v < 0 ? "−" : ""}${Math.abs(Math.round((100 * v) / food.total))}%`;
  let keys = groups
    .filter((g) => Math.abs(g.v) / food.total >= 0.005)
    .reverse() // đọc từ dưới lên giống thứ tự trong cột
    .map((g) => `<span class="key" style="--c:${g.color}">${g.name} ${pct(g.v)}</span>`);
  keys.push(`<span class="key" style="--c:linear-gradient(180deg, #020202, #0d39a4)">${LOSS_NAME} ${pct(loss)}</span>`);
  // Chia đều thành 2 dòng (dòng trên nhiều hơn dòng dưới tối đa 1 mục)
  let half = Math.ceil(keys.length / 2);
  dom.cardLegend.html(
    [keys.slice(0, half), keys.slice(half)]
      .filter((row) => row.length)
      .map((row) => `<span class="legend-row">${row.join("")}</span>`)
      .join(""),
  );
}

// =====================================================================
//  HTML, CHUỘT, BÀN PHÍM
// =====================================================================
function connectDom() {
  dom.head = select("#game-head");
  dom.title = select("#game-title");
  dom.sub = select("#game-sub");
  dom.lock = select("#btn-lock");
  dom.explore = select("#btn-explore");
  dom.again = select("#btn-again"); // nút chữ "Try another pair" sau khi khoá
  dom.exploreHead = select("#explore-head");
  dom.card = select("#card");
  dom.cardName = select("#card-name");
  dom.cardGas = select("#card-gas");
  dom.cardNote = select("#card-note");
  dom.cardTotal = select("#card-total");
  dom.cardBarStages = select("#card-bar-stages");
  dom.cardBarLoss = select("#card-bar-loss");
  dom.cardLegend = select("#card-legend");

  dom.lock.mousePressed(lockGuess);
  dom.explore.mousePressed(enterExplore);
  // "Try another pair" (màn trò chơi sau khi khoá): cặp món mới, hạt giống mới → khối bên trong cũng mới
  dom.again.mousePressed(() => {
    if (physics) physics.stop();
    physics = null;
    heatDrips = [];
    SEED = floor(random(1000000000));
    newGame();
  });
  // Nút restart ở màn khám phá: chỉ thả lại 12 món và reset tranh, KHÔNG quay về trò chơi
  select("#btn-restart").mousePressed(enterExplore);
}

function showScreen(name) {
  screen = name;
  tellHost({ type: "et-screen", name: name });
  document.body.classList.toggle("screen-game", name === "game");
  document.body.classList.toggle("screen-explore", name === "explore");
}

// Chỉ xử lý khi bấm lên canvas (bấm nút HTML thì bỏ qua)
function onCanvas(event) {
  return !event || event.target === canvasElement;
}

// Vuốt để cuộn trang Everyday Trace (khi trò chơi nằm trong trang đó):
// vị trí ngón tay lần trước và vận tốc vuốt, để tính lượng cuộn và quán tính khi thả tay.
let swipeY = 0;
let swipeTime = 0;
let swipeVelocity = 0;

// p5 xử lý touch riêng với mouse: chuyển thao tác trên canvas vào cùng luồng game.
function touchStarted(event) {
  if (!onCanvas(event) || canvasTouchActive || event.touches.length !== 1) return;
  usingTouch = true;
  canvasTouchActive = true;
  swipeY = event.touches[0].screenY; // screenY: không đổi khi iframe bị cuộn đi theo trang
  swipeTime = performance.now();
  swipeVelocity = 0;
  mousePressed(event);
  return false;
}

function touchMoved(event) {
  if (!canvasTouchActive) return;
  // Đang kéo món bí ẩn → thao tác của trò chơi
  if (screen === "game" && dragging) {
    mouseDragged();
    return false;
  }
  // Không kéo gì → vuốt lên/xuống để cuộn trang bên ngoài (scrollHost có trong game.html)
  let y = event.touches[0].screenY;
  let now = performance.now();
  let dy = swipeY - y;
  swipeVelocity = dy / Math.max(1, now - swipeTime); // px mỗi mili giây
  swipeY = y;
  swipeTime = now;
  if (typeof scrollHost === "function") scrollHost(dy);
  return false;
}

function touchEnded(event) {
  if (!canvasTouchActive) return;
  canvasTouchActive = false;
  // Vừa vuốt nhanh (không phải đang kéo) → cho trang trôi tiếp một đoạn
  if (!dragging && Math.abs(swipeVelocity) > 0.3 && typeof flingHost === "function") flingHost(swipeVelocity);
  swipeVelocity = 0;
  // touchcancel không phải là một lần bấm hoàn chỉnh.
  if (event.type === "touchcancel") {
    dragging = null;
    pressInfo = null;
  } else {
    mouseReleased(event);
  }
  return false;
}

// Khi đã bung hết món, rê chuột để rẽ nhẹ đống hạt trên desktop.
function mouseMoved(event) {
  if (
    screen !== "explore" ||
    !physics ||
    usingTouch ||
    mouseIsPressed ||
    width < 1025 ||
    !window.matchMedia("(hover: hover) and (pointer: fine)").matches ||
    !onCanvas(event) ||
    exploreState.dropIndex < exploreState.dropQueue.length ||
    physics.bodies.length ||
    exploreState.spawnQueue.length
  )
    return;

  const moveX = mouseX - pmouseX,
    moveY = mouseY - pmouseY;
  const length2 = moveX * moveX + moveY * moveY;
  if (length2 < 1 || length2 > 150 * 150) return;
  const radius = 95;
  let touched = false;
  for (const piece of physics.pieces) {
    // Khoảng cách tới cả đoạn chuột vừa đi qua, tránh bỏ sót khi rê nhanh.
    const projection = Math.max(
      0,
      Math.min(1, ((piece.position.x - pmouseX) * moveX + (piece.position.y - pmouseY) * moveY) / length2),
    );
    let dx = piece.position.x - (pmouseX + moveX * projection);
    let dy = piece.position.y - (pmouseY + moveY * projection);
    const distance = Math.hypot(dx, dy);
    if (distance >= radius) continue;
    if (distance < 0.01) {
      dx = -moveY / Math.sqrt(length2);
      dy = moveX / Math.sqrt(length2);
    } else {
      dx /= distance;
      dy /= distance;
    }
    const push = 4.2 * (1 - distance / radius);
    touched = true;
    Matter.Sleeping.set(piece, false);
    Matter.Body.setVelocity(piece, {
      x: Math.max(-9, Math.min(9, piece.velocity.x + dx * push)),
      y: Math.max(-9, Math.min(9, piece.velocity.y + (dy - 0.35) * push)),
    });
  }
  if (touched) tellHost({ type: "et-sfx", name: "brush" });
}

function mousePressed(event) {
  if (!onCanvas(event)) return;
  if (screen === "explore") {
    const isTouch = !!(event && event.type && event.type.startsWith("touch"));
    if (!isTouch) {
      usingTouch = false;
      touchPicked = null;
    }
    pressInfo = { x: mouseX, y: mouseY, t: millis(), body: physics.bodyAt(mouseX, mouseY), isTouch };
    if (isTouch) return false; // Ngăn trình duyệt tạo thêm sự kiện chuột sau khi chạm.
    return;
  }

  if (gamePhase !== "guess") return;
  let h = handlePos(gameState.guessScale);
  if (dist(mouseX, mouseY, h.x, h.y) < handleR() + 10) {
    dragging = { mode: "handle" };
  } else if (overMystery(gameState.guessScale)) {
    dragging = {
      mode: "body",
      s0: gameState.guessScale,
      d0: Math.max(20, dist(mouseX, mouseY, gameState.mysteryX, gameState.ground)),
    };
  }
}

function mouseDragged() {
  if (screen !== "game" || !dragging) return;
  let s;
  if (dragging.mode === "handle") {
    // nút kéo bám theo con trỏ: khoảng cách tới điểm giữa đáy hình tỉ lệ với s
    s =
      dist(mouseX, mouseY, gameState.mysteryX, gameState.ground) /
      Math.hypot(gameState.mysteryFood.bbox[2] / 2, gameState.mysteryFood.bbox[3]);
  } else {
    s = (dragging.s0 * Math.max(20, dist(mouseX, mouseY, gameState.mysteryX, gameState.ground))) / dragging.d0;
  }
  gameState.guessScale = constrain(s, gameState.minimumScale, gameState.maximumScale);
  markAdjusted();
  return false;
}

function mouseReleased(event) {
  dragging = null;
  if (screen !== "explore" || !pressInfo) return;

  // "Bấm" = nhả chuột nhanh và gần chỗ nhấn. Kéo đi xa hoặc giữ lâu là "kéo", không nổ.
  let isTouch = pressInfo.isTouch;
  // p5 giữ tọa độ lần di chuyển cuối khi touchend; lấy điểm nhả thực tế từ changedTouches.
  let x = mouseX,
    y = mouseY;
  if (isTouch && event && event.changedTouches && event.changedTouches.length) {
    const rect = canvasElement.getBoundingClientRect();
    x = ((event.changedTouches[0].clientX - rect.left) * width) / rect.width;
    y = ((event.changedTouches[0].clientY - rect.top) * height) / rect.height;
  }
  let isTap =
    dist(x, y, pressInfo.x, pressInfo.y) < (isTouch ? 18 : 8) && millis() - pressInfo.t < (isTouch ? 700 : 400);
  let body = pressInfo.body;
  pressInfo = null;
  let hit = isTap && body && physics.bodies.includes(body);
  if (isTouch && isTap) {
    if (hit && body === touchPicked) {
      touchPicked = null;
      hideCard();
      explode(body);
    } else if (hit) {
      touchPicked = body;
      showCard(body.fig, x, y);
    } else {
      touchPicked = null;
      hideCard();
    }
  } else if (!isTouch && hit) {
    hideCard();
    explode(body);
  }
  if (isTouch) return false;
}

function keyPressed() {
  if (screen !== "game" || gamePhase !== "guess") return;
  if (keyCode === UP_ARROW || keyCode === RIGHT_ARROW) {
    gameState.guessScale = constrain(gameState.guessScale * 1.05, gameState.minimumScale, gameState.maximumScale);
    markAdjusted();
  } else if (keyCode === DOWN_ARROW || keyCode === LEFT_ARROW) {
    gameState.guessScale = constrain(gameState.guessScale / 1.05, gameState.minimumScale, gameState.maximumScale);
    markAdjusted();
  } else if (keyCode === ENTER) {
    lockGuess();
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  if (screen === "explore") enterExplore();
  else if (gameState) layoutGame();
}

// Báo cho trang ngoài biết đã thả bao nhiêu phần phát thải, để nhạc nền thay đổi theo
function reportHeat() {
  if (window.self === window.top || !TOTAL_EMISSIONS) return;
  window.parent.postMessage({ type: "et-heat", value: released / TOTAL_EMISSIONS }, "*");
}

function tellHost(message) {
  if (window.self !== window.top) window.parent.postMessage(message, "*");
}

// Mỗi khi 1 dải màu chạm đỉnh hoặc đáy sóng (cùng công thức với funkyColumn) thì báo ra ngoài để vang 1 nốt
let lastHalfWave = [];
function reportWaves() {
  columns.forEach((column, band) => {
    let angle = (millis() / (1000 / 60)) * column.speed + column.phase + 0.7;
    let half = Math.floor((angle - HALF_PI) / PI);
    if (lastHalfWave[band] !== undefined && half !== lastHalfWave[band]) {
      tellHost({ type: "et-wave", band: band, crest: half % 2 === 0 });
    }
    lastHalfWave[band] = half;
  });
}
