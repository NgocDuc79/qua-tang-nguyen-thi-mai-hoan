(function () {
  "use strict";

  // 1. Font Size Controls (A- / A / A+ / A++)
  const FONT_SCALES = {
    "sm": 0.92,
    "md": 1.0,
    "lg": 1.12,
    "xl": 1.24
  };

  const fontButtons = document.querySelectorAll(".font-btn");
  function applyFontScale(key) {
    const scale = FONT_SCALES[key] || 1.0;
    document.documentElement.style.setProperty("--font-scale", String(scale));
    fontButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.size === key);
    });
    try {
      localStorage.setItem("gift_font_scale_1212", key);
    } catch (_) {}
  }

  fontButtons.forEach((btn) => {
    btn.addEventListener("click", () => applyFontScale(btn.dataset.size));
  });

  try {
    const saved = localStorage.getItem("gift_font_scale_1212");
    if (saved && FONT_SCALES[saved]) {
      applyFontScale(saved);
    }
  } catch (_) {}

  // 2. Audio System: Primary MP3 ("Happy Birthday to You - Piano Instrumental") + Web Audio API Fallback
  const audioEl = document.getElementById("bg-music");
  const musicBtn = document.getElementById("music-toggle");
  const musicLabel = document.getElementById("music-label");
  const musicIcon = document.getElementById("music-icon");

  let isMusicPlaying = false;
  let usingWebAudioFallback = false;
  let audioCtx = null;
  let fallbackTimer = null;

  // Fallback Web Audio API gentle melody ("Happy Birthday to You" - Public Domain 3/4)
  const FALLBACK_NOTES = [
    [392.00, 0.42], [392.00, 0.22], [440.00, 0.64], [392.00, 0.64], [523.25, 0.64], [493.88, 1.25],
    [392.00, 0.42], [392.00, 0.22], [440.00, 0.64], [392.00, 0.64], [587.33, 0.64], [523.25, 1.25],
    [392.00, 0.42], [392.00, 0.22], [783.99, 0.64], [659.25, 0.64], [523.25, 0.64], [493.88, 0.64], [440.00, 1.15],
    [698.46, 0.42], [698.46, 0.22], [659.25, 0.64], [523.25, 0.64], [587.33, 0.64], [523.25, 1.50]
  ];

  function playWebAudioNote(freq, durSec, startTime) {
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(0.075, startTime + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0008, startTime + durSec);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(startTime);
    osc.stop(startTime + durSec + 0.05);
  }

  function scheduleFallbackLoop() {
    if (!isMusicPlaying || !usingWebAudioFallback) return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    let t = audioCtx.currentTime + 0.06;
    let totalDur = 0;
    FALLBACK_NOTES.forEach(([freq, dur]) => {
      playWebAudioNote(freq, dur, t);
      t += dur;
      totalDur += dur;
    });
    fallbackTimer = window.setTimeout(scheduleFallbackLoop, Math.round(totalDur * 1000));
  }

  function stopFallbackLoop() {
    if (fallbackTimer) {
      clearTimeout(fallbackTimer);
      fallbackTimer = null;
    }
    if (audioCtx && audioCtx.state === "running") {
      audioCtx.suspend().catch(() => {});
    }
  }

  function updateMusicButtonUI() {
    if (!musicBtn) return;
    musicBtn.classList.toggle("is-muted", !isMusicPlaying);
    musicBtn.setAttribute("aria-pressed", String(isMusicPlaying));
    if (musicIcon) musicIcon.textContent = isMusicPlaying ? "♪" : "✕";
    if (musicLabel) musicLabel.textContent = isMusicPlaying ? "Nhạc: Đang phát" : "Nhạc: Đã tắt";
  }

  async function startMusic() {
    if (audioEl) {
      audioEl.volume = 0.65;
      try {
        await audioEl.play();
        usingWebAudioFallback = false;
        isMusicPlaying = true;
        updateMusicButtonUI();
        return;
      } catch (_) {
        // Switch seamlessly to Web Audio API fallback if MP3 unavailable/blocked
      }
    }
    usingWebAudioFallback = true;
    isMusicPlaying = true;
    scheduleFallbackLoop();
    updateMusicButtonUI();
  }

  function pauseMusic() {
    isMusicPlaying = false;
    if (audioEl && !audioEl.paused) {
      audioEl.pause();
    }
    stopFallbackLoop();
    updateMusicButtonUI();
  }

  if (musicBtn) {
    musicBtn.addEventListener("click", () => {
      if (isMusicPlaying) {
        pauseMusic();
      } else {
        startMusic();
      }
    });
  }

  // 3. Welcome Overlay & Celebratory Sparkle Burst
  const welcomeOverlay = document.getElementById("welcome-overlay");
  const openGiftBtn = document.getElementById("btn-open-gift");
  let fireworkBursts = [];

  function triggerCelebrationBurst() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const centers = [
      { x: w * 0.25, y: h * 0.3 },
      { x: w * 0.5, y: h * 0.22 },
      { x: w * 0.75, y: h * 0.32 }
    ];
    const palette = ["#DFB14B", "#C9304B", "#F59E0B", "#2A9D8F", "#F472B6"];
    centers.forEach((c) => {
      for (let i = 0; i < 24; i++) {
        const angle = (Math.PI * 2 * i) / 24 + (Math.random() - 0.5) * 0.2;
        const speed = 1.4 + Math.random() * 2.8;
        fireworkBursts.push({
          x: c.x,
          y: c.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          size: 2.2 + Math.random() * 2.4,
          color: palette[i % palette.length]
        });
      }
    });
  }

  if (openGiftBtn && welcomeOverlay) {
    openGiftBtn.addEventListener("click", () => {
      welcomeOverlay.classList.add("is-hidden");
      startMusic();
      triggerCelebrationBurst();
    });
  }

  // 4. Gentle Falling Rose Petals & Golden Sparkles Canvas
  const canvas = document.getElementById("petal-canvas");
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext("2d");
    let cw = 0;
    let ch = 0;
    let petals = [];

    function resizeCanvas() {
      cw = window.innerWidth;
      ch = window.innerHeight;
      canvas.width = cw;
      canvas.height = ch;
    }

    function initPetals() {
      const count = cw < 600 ? 18 : 30;
      petals = [];
      for (let i = 0; i < count; i++) {
        petals.push({
          x: Math.random() * cw,
          y: Math.random() * ch,
          r: 4 + Math.random() * 5.5,
          vy: 0.45 + Math.random() * 0.75,
          vx: (Math.random() - 0.5) * 0.45,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.02,
          isGold: i % 3 === 0
        });
      }
    }

    resizeCanvas();
    initPetals();
    window.addEventListener("resize", resizeCanvas);

    function drawFrame() {
      ctx.clearRect(0, 0, cw, ch);

      // Gentle falling petals & golden shimmer
      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        p.y += p.vy;
        p.x += p.vx + Math.sin(p.y * 0.015) * 0.3;
        p.rot += p.vrot;

        if (p.y > ch + 15) {
          p.y = -12;
          p.x = Math.random() * cw;
        }
        if (p.x > cw + 15) p.x = -12;
        if (p.x < -15) p.x = cw + 12;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.beginPath();
        if (p.isGold) {
          ctx.fillStyle = "rgba(212, 175, 55, 0.38)";
          ctx.arc(0, 0, p.r * 0.45, 0, Math.PI * 2);
        } else {
          ctx.fillStyle = "rgba(198, 62, 88, 0.24)";
          ctx.ellipse(0, 0, p.r, p.r * 0.58, 0, 0, Math.PI * 2);
        }
        ctx.fill();
        ctx.restore();
      }

      // Celebratory firework sparkles when opening card
      for (let j = fireworkBursts.length - 1; j >= 0; j--) {
        const f = fireworkBursts[j];
        f.x += f.vx;
        f.y += f.vy;
        f.vy += 0.035;
        f.alpha -= 0.014;
        if (f.alpha <= 0) {
          fireworkBursts.splice(j, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = f.alpha;
        ctx.fillStyle = f.color;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      requestAnimationFrame(drawFrame);
    }

    requestAnimationFrame(drawFrame);
  }

  // 5. Active Trang Lộc Navigation Highlighter
  const sections = document.querySelectorAll(".trang-loc");
  const navLinks = document.querySelectorAll(".loc-link");

  if ("IntersectionObserver" in window && sections.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("id");
            navLinks.forEach((lnk) => {
              lnk.classList.toggle("active", lnk.getAttribute("href") === "#" + id);
            });
          }
        });
      },
      { rootMargin: "-25% 0px -60% 0px", threshold: 0.05 }
    );
    sections.forEach((sec) => observer.observe(sec));
  }

  // 6. Lightbox Photo Viewer
  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lightbox-img");
  const lbCap = document.getElementById("lightbox-caption");
  const lbClose = document.getElementById("lb-close");
  const lbPrev = document.getElementById("lb-prev");
  const lbNext = document.getElementById("lb-next");

  const zoomables = Array.from(document.querySelectorAll("[data-lightbox]"));
  let currentIndex = 0;

  function showLightboxAt(idx) {
    if (!zoomables.length || !lightbox || !lbImg || !lbCap) return;
    currentIndex = (idx + zoomables.length) % zoomables.length;
    const item = zoomables[currentIndex];
    const imgTag = item.tagName === "IMG" ? item : item.querySelector("img");
    if (!imgTag) return;
    lbImg.src = imgTag.getAttribute("src");
    lbImg.alt = imgTag.getAttribute("alt") || "Khoảnh khắc đáng nhớ";
    lbCap.textContent = item.getAttribute("data-caption") || imgTag.getAttribute("alt") || "";
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
  }

  zoomables.forEach((el, idx) => {
    el.addEventListener("click", () => showLightboxAt(idx));
  });

  if (lbClose) lbClose.addEventListener("click", closeLightbox);
  if (lbPrev) lbPrev.addEventListener("click", (e) => { e.stopPropagation(); showLightboxAt(currentIndex - 1); });
  if (lbNext) lbNext.addEventListener("click", (e) => { e.stopPropagation(); showLightboxAt(currentIndex + 1); });

  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (!lightbox || !lightbox.classList.contains("is-open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") showLightboxAt(currentIndex - 1);
    if (e.key === "ArrowRight") showLightboxAt(currentIndex + 1);
  });
})();
