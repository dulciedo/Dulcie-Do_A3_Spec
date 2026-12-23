// =====================================================================
//  EVERYDAY TRACE: menu toàn màn hình + đánh dấu mục đang xem
// =====================================================================

let menu = document.querySelector("#site-menu");
let toggleButton = document.querySelector(".menu-toggle");
let menuLinks = document.querySelectorAll("#site-menu a, .site-header .logo");

// Menu đóng thì không bấm được và phím Tab không đi vào (inert)
menu.inert = true;

function setMenu(open) {
  menu.classList.toggle("is-open", open);
  menu.inert = !open;
  menu.setAttribute("aria-hidden", String(!open));
  // class menu-open trên body: khoá cuộn trang và biến 3 gạch thành dấu X (xem site.css)
  document.body.classList.toggle("menu-open", open);
  toggleButton.setAttribute("aria-expanded", String(open));
  toggleButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}

// 1 nút làm cả 2 việc: đang đóng thì mở, đang mở thì đóng
toggleButton.addEventListener("click", () => setMenu(!menu.classList.contains("is-open")));

// Bấm 1 mục trong menu (hoặc logo ET) → đóng menu, trang cuộn tới phần đó
menuLinks.forEach((link) => link.addEventListener("click", () => setMenu(false)));

// Phím Esc cũng đóng menu
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menu.classList.contains("is-open")) {
    setMenu(false);
    toggleButton.focus();
  }
});

// Trang vừa tải xong → chữ "Everyday Trace" trượt lên (xem .hero-line trong site.css)
requestAnimationFrame(() => document.body.classList.add("is-loaded"));

// Mục đang xem trên trang thì tô cam trong menu (như chữ "food" trong hình thiết kế).
// IntersectionObserver báo khi 1 phần chiếm phần lớn màn hình.
let sectionLinks = menu.querySelectorAll("[data-section]");
let observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      // 1 mục menu có thể ứng với nhiều phần (vd. "food" = phần thông tin + trò chơi)
      sectionLinks.forEach((link) =>
        link.classList.toggle("is-current", link.dataset.section.split(" ").includes(entry.target.id)),
      );
    });
  },
  { threshold: 0.5 },
);
document.querySelectorAll("main section[id]").forEach((section) => observer.observe(section));

// =====================================================================
//  CUỘN: chữ và ảnh hiện dần khi cuộn tới
// =====================================================================

// Phần tử .reveal hiện dần khi lọt vào màn hình (chỉ chạy 1 lần cho mỗi phần tử)
let revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15 },
);
document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

// =====================================================================
//  NÚT MENU ĐỔI SANG MÀU ĐEN KHI NẰM TRÊN QUẦNG TRẮNG Ở ĐẦU TRANG (như hình thiết kế)
// =====================================================================
let toggle = document.querySelector(".menu-toggle");
let hero = document.querySelector(".hero");

let logo = document.querySelector(".site-header .logo");

function updateToggleColor() {
  // Quầng trắng nằm ở khoảng 1/4 trên của trang mở đầu
  let atTop = window.scrollY < hero.offsetHeight * 0.16;
  toggle.classList.toggle("is-dark", atTop);
  // Điện thoại: nền bị dời sang phải nên góc trái cũng là màu trắng → logo ET cũng chuyển đen
  logo.classList.toggle("is-dark", atTop && window.innerWidth <= 760);
}

window.addEventListener("scroll", updateToggleColor, { passive: true });
window.addEventListener("resize", updateToggleColor);
updateToggleColor();

// =====================================================================
//  CON SỐ CHẠY TỪ 0 LÊN KHI CUỘN TỚI (phần thông tin trước trò chơi)
// =====================================================================
let counters = document.querySelectorAll("[data-count]");

function runCounter(el) {
  let target = Number(el.dataset.count);
  let start = performance.now();
  let duration = 1400;
  function step(now) {
    let t = Math.min(1, (now - start) / duration);
    let eased = 1 - Math.pow(1 - t, 3); // nhanh lúc đầu, chậm dần về cuối
    el.textContent = Math.round(target * eased);
    if (t < 1) requestAnimationFrame(step);
  }
  el.textContent = "0";
  requestAnimationFrame(step);
}

if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  let counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          runCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.6 },
  );
  counters.forEach((el) => counterObserver.observe(el));
}

// =====================================================================
//  CUỘN TRANG KHI ĐANG Ở TRÊN TRÒ CHƠI (iframe game.html gửi lượng cần cuộn sang đây)
// =====================================================================
let flingFrame = null;

window.addEventListener("message", (event) => {
  let data = event.data;
  let gameFrame = document.querySelector("#food iframe");
  if (event.source !== gameFrame?.contentWindow || !data || typeof data !== "object") return;

  if (data.type === "et-scroll") {
    if (!Number.isFinite(data.dy)) return;
    cancelAnimationFrame(flingFrame); // đang trôi quán tính mà vuốt tiếp thì dừng trôi
    // "instant": không dùng cuộn mượt của trang (scroll-behavior: smooth) để theo kịp ngón tay / con lăn
    window.scrollBy({ top: data.dy, left: 0, behavior: "instant" });
  }

  if (data.type === "et-fling") {
    if (!Number.isFinite(data.velocity)) return;
    // Quán tính: vận tốc giảm dần 5% mỗi khung hình cho tới khi gần như đứng yên
    let velocity = data.velocity * 16; // px mỗi khung hình (~16 ms)
    cancelAnimationFrame(flingFrame);
    let step = () => {
      window.scrollBy({ top: velocity, left: 0, behavior: "instant" });
      velocity *= 0.95;
      if (Math.abs(velocity) > 0.5) flingFrame = requestAnimationFrame(step);
    };
    flingFrame = requestAnimationFrame(step);
  }
});

// =====================================================================
//  NHẠC NỀN: bấm nút để bật / tắt; nhạc căng dần khi thả món ăn trong trò chơi
// =====================================================================
let soundButton = document.querySelector(".sound-toggle");
let soundOn = true; // mặc định bật
Ambient.setUrgency(0.25);

// Ba trạng thái: đang đọc trang (nhạc nền đầy đủ) → đang chơi (nhạc nhỏ lại) → biểu đồ (đổi sang ChartSound)
let gameFrameBox = document.querySelector("#food iframe");
let inGameSection = false;
let gameScreen = "game"; // game.html báo "game" hoặc "explore"

function updateMix() {
  let onChart = inGameSection && gameScreen === "explore";
  Ambient.setMix(onChart ? 0 : inGameSection ? 0.35 : 1);
  ChartSound.setActive(onChart);
}

new IntersectionObserver(
  (entries) => {
    inGameSection = entries[0].intersectionRatio >= 0.5;
    updateMix();
  },
  { threshold: [0, 0.5, 1] },
).observe(gameFrameBox);

function playSound() {
  Sfx.setOn(true);
  Ambient.start();
  ChartSound.setOn(true);
}
function pauseSound() {
  Sfx.setOn(false);
  Ambient.stop();
  ChartSound.setOn(false);
}

soundButton.addEventListener("click", () => {
  soundOn = !soundOn;
  soundButton.textContent = soundOn ? "Sound on" : "Sound off";
  soundButton.setAttribute("aria-pressed", String(soundOn));
  if (soundOn) playSound();
  else pauseSound();
});

// Trình duyệt chỉ cho phát tiếng sau khi người xem bấm / chạm / gõ phím lần đầu
function unlockSound(event) {
  if (event?.target === soundButton) return; // bấm chính nút này thì để sự kiện click ở trên xử lý
  if (soundOn && !document.hidden) playSound();
}
["pointerup", "keydown"].forEach((type) => document.addEventListener(type, unlockSound));

// Chuyển sang tab khác thì tắt tiếng, quay lại thì phát tiếp
document.addEventListener("visibilitychange", () => {
  if (!soundOn) return;
  if (document.hidden) pauseSound();
  else playSound();
});

// Tin nhắn từ trò chơi (iframe)
window.addEventListener("message", (event) => {
  let data = event.data;
  if (event.source !== gameFrameBox?.contentWindow || !data) return;
  if (data.type === "et-gesture") unlockSound();
  if (data.type === "et-screen") {
    gameScreen = data.name;
    updateMix();
  }
  if (data.type === "et-heat" && Number.isFinite(data.value)) {
    Ambient.setUrgency(0.25 + 0.75 * data.value);
  }
  if (data.type === "et-wave") ChartSound.wave(data.band, data.crest);
  if (data.type === "et-red" && Number.isFinite(data.size)) ChartSound.red(data.size);
});

// Hiệu ứng âm thanh theo tin nhắn từ trò chơi
window.addEventListener("message", (event) => {
  if (event.source !== gameFrameBox?.contentWindow || event.data?.type !== "et-sfx") return;
  if (event.data.name === "button" || event.data.name === "drop") Sfx.play(event.data.name);
  if (event.data.name === "brush") Sfx.brush();
});
