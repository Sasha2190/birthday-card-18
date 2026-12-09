const TOTAL_PHOTOS = 23;
const PHOTO_FOLDER = "photos";
const PHOTO_EXT = "jpg"; // Якщо фото у форматі .png або .jpeg — замініть тут

const envelopeScreen = document.getElementById("envelope-screen");
const openEnvelopeBtn = document.getElementById("open-envelope-btn");
const envelopeEl = openEnvelopeBtn ? openEnvelopeBtn.querySelector(".envelope") : null;
const cardScreen = document.getElementById("card-screen");
const replayFireworksBtn = document.getElementById("replay-fireworks-btn");

const bgMusic = document.getElementById("bg-music");
const musicToggleBtn = document.getElementById("music-toggle-btn");

const photoGrid = document.getElementById("photo-grid");
const photoCounter = document.getElementById("photo-counter");
const prevPhotoBtn = document.getElementById("prev-photo-btn");
const nextPhotoBtn = document.getElementById("next-photo-btn");

const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightbox-img");
const closeLightboxBtn = document.getElementById("close-lightbox-btn");
const lightboxPrevBtn = document.getElementById("lightbox-prev-btn");
const lightboxNextBtn = document.getElementById("lightbox-next-btn");

let currentPhotoIndex = 0;
let isMusicPlaying = false;

/* ---------------- АНІМАЦІЯ СЕРДЕЧОК ТА САЛЮТУ ---------------- */
const canvas = document.getElementById("hearts-canvas");
const ctx = canvas ? canvas.getContext("2d") : null;
let particles = [];

function resizeCanvas() {
  if (!canvas) return;
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

const HEART_COLORS = ["#ff4d73", "#ff7593", "#ffa3b8", "#e5b869", "#f8da9d"];

function drawHeart(x, y, size, color, alpha, rotation) {
  if (!ctx) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.globalAlpha = Math.max(0, alpha);
  ctx.fillStyle = color;

  ctx.beginPath();
  const s = size * 0.5;
  ctx.moveTo(0, s * 0.6);
  ctx.bezierCurveTo(-s * 1.3, -s * 0.6, -s * 0.6, -s * 1.7, 0, -s * 0.7);
  ctx.bezierCurveTo(s * 0.6, -s * 1.7, s * 1.3, -s * 0.6, 0, s * 0.6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function spawnAmbientHeart() {
  if (!canvas || particles.length > 90) return;
  particles.push({
    type: "ambient",
    x: Math.random() * canvas.width,
    y: canvas.height + 20,
    vx: (Math.random() - 0.5) * 0.9,
    vy: -(1.1 + Math.random() * 1.4),
    size: 12 + Math.random() * 12,
    color: HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)],
    alpha: 0.55 + Math.random() * 0.35,
    rotation: (Math.random() - 0.5) * 0.5,
    vr: (Math.random() - 0.5) * 0.02
  });
}

function triggerHeartFirework(originX, originY) {
  if (!ctx) return;
  const burstCount = 65;
  for (let i = 0; i < burstCount; i++) {
    const angle = (Math.PI * 2 * i) / burstCount + (Math.random() - 0.5) * 0.25;
    const speed = 2.5 + Math.random() * 7.5;
    particles.push({
      type: "firework",
      x: originX,
      y: originY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 1.5,
      gravity: 0.13,
      drag: 0.985,
      size: 14 + Math.random() * 16,
      color: HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)],
      alpha: 1,
      decay: 0.011 + Math.random() * 0.008,
      rotation: (Math.random() - 0.5) * 0.8,
      vr: (Math.random() - 0.5) * 0.08
    });
  }
}

function animateParticles() {
  if (ctx && canvas) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      if (p.type === "ambient") {
        p.x += p.vx + Math.sin(p.y * 0.02) * 0.35;
        p.y += p.vy;
        p.rotation += p.vr;
        drawHeart(p.x, p.y, p.size, p.color, p.alpha, p.rotation);
        if (p.y < -30) particles.splice(i, 1);
      } else {
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.vr;
        p.alpha -= p.decay;
        drawHeart(p.x, p.y, p.size, p.color, p.alpha, p.rotation);
        if (p.alpha <= 0) particles.splice(i, 1);
      }
    }
  }

  requestAnimationFrame(animateParticles);
}

setInterval(spawnAmbientHeart, 450);
animateParticles();

/* ---------------- ФОНОВА МУЗИКА ---------------- */
function updateMusicButton() {
  if (!musicToggleBtn) return;
  musicToggleBtn.textContent = isMusicPlaying ? "♪ Музика: грає" : "♪ Музика: пауза";
}

function startBackgroundMusic() {
  if (!bgMusic) return;
  bgMusic.volume = 0.45;
  bgMusic
    .play()
    .then(() => {
      isMusicPlaying = true;
      if (musicToggleBtn) musicToggleBtn.classList.remove("hidden");
      updateMusicButton();
    })
    .catch(() => {
      if (musicToggleBtn) musicToggleBtn.classList.remove("hidden");
      isMusicPlaying = false;
      updateMusicButton();
    });
}

if (musicToggleBtn && bgMusic) {
  musicToggleBtn.addEventListener("click", () => {
    if (isMusicPlaying) {
      bgMusic.pause();
      isMusicPlaying = false;
    } else {
      bgMusic.play();
      isMusicPlaying = true;
    }
    updateMusicButton();
  });
}

document.querySelectorAll("video").forEach((videoEl) => {
  videoEl.addEventListener("play", () => {
    if (bgMusic && isMusicPlaying) {
      bgMusic.pause();
      isMusicPlaying = false;
      updateMusicButton();
    }
  });
});

/* ---------------- ВІДКРИТТЯ КОНВЕРТА ---------------- */
if (openEnvelopeBtn && envelopeEl) {
  openEnvelopeBtn.addEventListener("click", () => {
    if (envelopeEl.classList.contains("is-opening")) return;
    envelopeEl.classList.add("is-opening");

    startBackgroundMusic();

    const rect = openEnvelopeBtn.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    triggerHeartFirework(centerX, centerY);
    setTimeout(() => triggerHeartFirework(centerX - 110, centerY - 50), 260);
    setTimeout(() => triggerHeartFirework(centerX + 110, centerY - 50), 420);

    setTimeout(() => {
      if (envelopeScreen) envelopeScreen.classList.add("fade-out");
      setTimeout(() => {
        if (envelopeScreen) envelopeScreen.classList.add("hidden");
        if (cardScreen) cardScreen.classList.remove("hidden");
        window.scrollTo({ top: 0, behavior: "smooth" });
      }, 520);
    }, 750);
  });
}

if (replayFireworksBtn) {
  replayFireworksBtn.addEventListener("click", () => {
    const w = canvas ? canvas.width : window.innerWidth;
    const h = canvas ? canvas.height : window.innerHeight;
    triggerHeartFirework(w * 0.35, h * 0.38);
    setTimeout(() => triggerHeartFirework(w * 0.65, h * 0.35), 220);
    setTimeout(() => triggerHeartFirework(w * 0.5, h * 0.28), 440);
  });
}

/* ---------------- ГАЛЕРЕЯ 23 ФОТО ---------------- */
function renderGallery() {
  if (!photoGrid) return;
  photoGrid.innerHTML = "";
  for (let i = 1; i <= TOTAL_PHOTOS; i++) {
    const idx = i - 1;
    const src = `${PHOTO_FOLDER}/${i}.${PHOTO_EXT}`;

    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = `photo-tile${idx === currentPhotoIndex ? " is-active" : ""}`;
    tile.setAttribute("aria-label", `Фото ${i}`);

    const img = document.createElement("img");
    img.src = src;
    img.alt = "";
    img.loading = "lazy";

    tile.appendChild(img);
    tile.addEventListener("click", () => openLightbox(idx));
    photoGrid.appendChild(tile);
  }
  updatePhotoCounter();
}

function updatePhotoCounter() {
  if (photoCounter) {
    photoCounter.textContent = `Фото ${currentPhotoIndex + 1} з ${TOTAL_PHOTOS}`;
  }
  if (!photoGrid) return;
  const tiles = photoGrid.querySelectorAll(".photo-tile");
  tiles.forEach((t, idx) => {
    t.classList.toggle("is-active", idx === currentPhotoIndex);
  });
}

function stepPhoto(delta) {
  currentPhotoIndex = (currentPhotoIndex + delta + TOTAL_PHOTOS) % TOTAL_PHOTOS;
  updatePhotoCounter();
  if (lightbox && !lightbox.classList.contains("hidden")) {
    showLightboxPhoto(currentPhotoIndex);
  }
}

if (prevPhotoBtn) prevPhotoBtn.addEventListener("click", () => stepPhoto(-1));
if (nextPhotoBtn) nextPhotoBtn.addEventListener("click", () => stepPhoto(1));

/* ---------------- ЛАЙТБОКС ---------------- */
function showLightboxPhoto(index) {
  if (!lightboxImg) return;
  const num = index + 1;
  lightboxImg.src = `${PHOTO_FOLDER}/${num}.${PHOTO_EXT}`;
  lightboxImg.alt = "";
}

function openLightbox(index) {
  currentPhotoIndex = index;
  updatePhotoCounter();
  showLightboxPhoto(index);
  if (lightbox) lightbox.classList.remove("hidden");
}

function closeLightbox() {
  if (lightbox) lightbox.classList.add("hidden");
}

if (closeLightboxBtn) closeLightboxBtn.addEventListener("click", closeLightbox);
if (lightboxPrevBtn) lightboxPrevBtn.addEventListener("click", () => stepPhoto(-1));
if (lightboxNextBtn) lightboxNextBtn.addEventListener("click", () => stepPhoto(1));

if (lightbox) {
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });
}

document.addEventListener("keydown", (e) => {
  if (!lightbox || lightbox.classList.contains("hidden")) return;
  if (e.key === "Escape") closeLightbox();
  if (e.key === "ArrowLeft") stepPhoto(-1);
  if (e.key === "ArrowRight") stepPhoto(1);
});

renderGallery();
