(() => {
  const qs = (sel) => /** @type {HTMLElement|null} */ (document.querySelector(sel));

  const heartsLayer = qs("#heartsLayer");
  const petalsLayer = qs("#petalsLayer");
  const startCeremony = qs("#startCeremony");
  const btnYes = qs("#btnYes");
  const btnChoco = qs("#btnChoco");
  const proposalResult = qs("#proposalResult");
  const toast = qs("#toast");
  const themeToggle = qs("#themeToggle");
  const musicToggle = qs("#musicToggle");
  const btnDownloadCert = qs("#btnDownloadCert");
  const confettiCanvas = /** @type {HTMLCanvasElement|null} */ (qs("#confettiCanvas"));
  const marriedFor = qs("#marriedFor");

  if (
    !heartsLayer ||
    !petalsLayer ||
    !startCeremony ||
    !btnYes ||
    !btnChoco ||
    !proposalResult ||
    !toast ||
    !themeToggle ||
    !musicToggle ||
    !btnDownloadCert
  ) {
    return;
  }

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const random = (min, max) => Math.random() * (max - min) + min;

  // Toast helper
  let toastTimer = 0;
  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("is-on");
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("is-on"), 1800);
  }

  // Theme toggle (night ceremony)
  const THEME_KEY = "themeNight";
  function applyNightTheme(on) {
    document.body.classList.toggle("theme-night", on);
    themeToggle.setAttribute("aria-pressed", String(on));
    const text = themeToggle.querySelector(".btn__text");
    if (text) text.textContent = `Night: ${on ? "On" : "Off"}`;
  }

  const savedTheme = localStorage.getItem(THEME_KEY) === "1";
  applyNightTheme(savedTheme);
  themeToggle.addEventListener("click", () => {
    const next = !document.body.classList.contains("theme-night");
    applyNightTheme(next);
    localStorage.setItem(THEME_KEY, next ? "1" : "0");
    showToast(next ? "Night ceremony: ON" : "Night ceremony: OFF");
  });

  // Smooth scroll (hero button)
  startCeremony.addEventListener("click", () => {
    const story = qs("#story");
    story?.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  // Reveal on scroll
  const revealEls = Array.from(document.querySelectorAll(".reveal"));
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) entry.target.classList.add("in-view");
      }
    },
    { threshold: 0.14 },
  );
  revealEls.forEach((el) => io.observe(el));

  // Floating hearts
  let heartsTimer = 0;
  let heartsEnabled = !prefersReducedMotion;

  function spawnHeart({ xPct = random(0, 100), color, scale, duration } = {}) {
    if (!heartsEnabled) return;
    const heart = document.createElement("div");
    heart.className = "heart";
    const softColors = [
      "rgba(241,181,200,0.95)",
      "rgba(247,215,224,0.95)",
      "rgba(200,162,77,0.75)",
    ];
    heart.style.background = color || softColors[Math.floor(Math.random() * softColors.length)];
    heart.style.left = `${xPct}%`;
    heart.style.setProperty("--x", `${random(-10, 10)}px`);
    heart.style.setProperty("--drift", `${random(-70, 70)}px`);
    heart.style.setProperty("--s", `${scale ?? random(0.8, 1.65)}`);
    heart.style.setProperty("--dur", `${duration ?? random(7.5, 12)}s`);
    heartsLayer.appendChild(heart);
    window.setTimeout(() => heart.remove(), 14000);
  }

  function startHearts() {
    if (!heartsEnabled) return;
    if (heartsTimer) return;
    heartsTimer = window.setInterval(() => spawnHeart(), 520);
  }

  function stopHearts() {
    if (heartsTimer) window.clearInterval(heartsTimer);
    heartsTimer = 0;
  }

  startHearts();

  // Falling petals (soft bokeh)
  let petalsTimer = 0;
  let petalsEnabled = !prefersReducedMotion;

  function spawnPetal({ xPct = random(0, 100) } = {}) {
    if (!petalsEnabled) return;
    const petal = document.createElement("div");
    petal.className = "petal";
    const softColors = [
      "rgba(247,215,224,0.75)",
      "rgba(241,181,200,0.55)",
      "rgba(200,162,77,0.25)",
    ];
    petal.style.background = softColors[Math.floor(Math.random() * softColors.length)];
    petal.style.left = `${xPct}%`;
    petal.style.setProperty("--x", `${random(-12, 12)}px`);
    petal.style.setProperty("--drift", `${random(-90, 90)}px`);
    petal.style.setProperty("--dur", `${random(9, 15)}s`);
    petal.style.setProperty("--w", `${random(7, 14)}px`);
    petal.style.setProperty("--h", `${random(7, 14)}px`);
    petal.style.setProperty("--r0", `${random(-40, 40)}deg`);
    petal.style.setProperty("--r1", `${random(220, 420)}deg`);
    petalsLayer.appendChild(petal);
    window.setTimeout(() => petal.remove(), 17000);
  }

  function startPetals() {
    if (!petalsEnabled) return;
    if (petalsTimer) return;
    petalsTimer = window.setInterval(() => spawnPetal(), 620);
  }

  function stopPetals() {
    if (petalsTimer) window.clearInterval(petalsTimer);
    petalsTimer = 0;
  }

  startPetals();

  // Proposal actions
  let proposalLocked = false;

  function setResult(headline, sub) {
    proposalResult.innerHTML = "";
    const h = document.createElement("div");
    h.className = "result__headline";
    h.textContent = headline;
    proposalResult.appendChild(h);
    if (sub) {
      const s = document.createElement("div");
      s.className = "result__sub";
      s.textContent = sub;
      proposalResult.appendChild(s);
    }
  }

  function heartBurstFrom(el) {
    if (!heartsEnabled) return;
    const r = el.getBoundingClientRect();
    const baseX = r.left + r.width / 2;
    const baseY = r.top + r.height / 2;
    const count = 22;
    for (let i = 0; i < count; i++) {
      const heart = document.createElement("div");
      heart.className = "heart";
      const angle = (Math.PI * 2 * i) / count;
      const dist = random(40, 180);
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist;
      heart.style.left = `${(baseX / window.innerWidth) * 100}%`;
      heart.style.top = `${baseY}px`;
      heart.style.opacity = "0.95";
      heart.style.transform = "translate3d(0,0,0) rotate(45deg)";
      heart.style.background = i % 3 === 0 ? "rgba(200,162,77,0.9)" : "rgba(241,181,200,0.95)";
      heartsLayer.appendChild(heart);
      window.setTimeout(() => heart.remove(), 2200);

      heart.animate(
        [
          { transform: "translate3d(0,0,0) rotate(45deg) scale(0.6)", opacity: 0.0 },
          { transform: "translate3d(0,-8px,0) rotate(45deg) scale(1.0)", opacity: 0.95, offset: 0.15 },
          { transform: `translate3d(${dx}px, ${dy}px, 0) rotate(45deg) scale(0.9)`, opacity: 0.0 },
        ],
        { duration: random(900, 1300), easing: "cubic-bezier(.2,.9,.2,1)", fill: "forwards" },
      );
    }
  }

  function ringPopFrom(el) {
    const r = el.getBoundingClientRect();
    const ring = document.createElement("div");
    ring.className = "ring-pop";
    ring.style.left = `${r.left + r.width / 2}px`;
    ring.style.top = `${r.top + r.height / 2}px`;
    document.body.appendChild(ring);
    window.setTimeout(() => ring.remove(), 1100);
  }

  function vibrate(ms) {
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      // Some browsers ignore it; it’s fine.
      // @ts-ignore
      navigator.vibrate(ms);
    }
  }

  btnYes.addEventListener("click", () => {
    if (proposalLocked) return;
    proposalLocked = true;
    setResult(
      "Congratulations Mrs. Imane Achraf Online Edition 2026",
      "Now please accept unlimited virtual kisses.",
    );
    showToast("She said YES 💍");
    vibrate(25);
    ringPopFrom(btnYes);
    heartBurstFrom(btnYes);
    startConfetti();
    intensifyHearts(2600);
  });

  btnChoco.addEventListener("click", () => {
    setResult(
      "Chocolate delivery from Morocco is on the way 😌",
      "The ceremony pauses for snacks and soft smiles.",
    );
    showToast("Chocolate first 🍫");
    vibrate(12);
    ringPopFrom(btnChoco);
    heartBurstFrom(btnChoco);
  });

  // Contract signatures
  const signatureForm = /** @type {HTMLFormElement|null} */ (qs("#signatureForm"));
  const sigHusband = /** @type {HTMLInputElement|null} */ (qs("#sigHusband"));
  const sigWife = /** @type {HTMLInputElement|null} */ (qs("#sigWife"));
  const signedStamp = qs("#signedStamp");

  if (sigHusband) sigHusband.value = localStorage.getItem("sigHusband") || "Achraf";
  if (sigWife) sigWife.value = localStorage.getItem("sigWife") || "Imane";

  function setStamp(text) {
    if (!signedStamp) return;
    signedStamp.textContent = text;
    signedStamp.classList.remove("is-stamped");
    if (text) {
      // restart animation
      void signedStamp.offsetWidth;
      signedStamp.classList.add("is-stamped");
    }
  }

  signatureForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const h = (sigHusband?.value || "").trim();
    const w = (sigWife?.value || "").trim();
    if (!h || !w) {
      showToast("Both signatures, your honor.");
      return;
    }
    localStorage.setItem("sigHusband", h);
    localStorage.setItem("sigWife", w);
    setStamp("SIGNED • LOVE APPROVED");
    showToast("Contract sealed ✨");
    intensifyHearts(1400);
  });

  function downloadBlob(blob, filename) {
    const a = document.createElement("a");
    const url = URL.createObjectURL(blob);
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 800);
  }

  function escapeXml(s) {
    return s
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&apos;");
  }

  function certificateSvg({ husband, wife }) {
    const ceremonyDate = "February 18, 2026";
    const firstSpoke = "Night of 10/07/2025";
    const relationship = "19/0/2025";
    const createdAt = new Date().toLocaleString();

    const h = escapeXml(husband);
    const w = escapeXml(wife);

    // Pure SVG download (no external libs). Uses generic fonts for portability.
    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1400" height="900" viewBox="0 0 1400 900">
  <defs>
    <linearGradient id="g" x1="0" x2="1" y1="0" y2="1">
      <stop offset="0" stop-color="#fff7fb"/>
      <stop offset="0.45" stop-color="#ffffff"/>
      <stop offset="1" stop-color="#fff0f6"/>
    </linearGradient>
    <linearGradient id="gold" x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stop-color="#c8a24d" stop-opacity="0.95"/>
      <stop offset="0.5" stop-color="#f1b5c8" stop-opacity="0.95"/>
      <stop offset="1" stop-color="#c8a24d" stop-opacity="0.95"/>
    </linearGradient>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="18" stdDeviation="22" flood-color="#1f1a1c" flood-opacity="0.16"/>
    </filter>
    <filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="1.2"/>
    </filter>
  </defs>

  <rect x="0" y="0" width="1400" height="900" fill="url(#g)"/>
  <g opacity="0.75" filter="url(#soft)">
    <circle cx="220" cy="200" r="170" fill="#f7d7e0"/>
    <circle cx="1180" cy="210" r="220" fill="#f1b5c8" opacity="0.55"/>
    <circle cx="1080" cy="720" r="240" fill="#f7d7e0" opacity="0.5"/>
    <circle cx="280" cy="720" r="220" fill="#c8a24d" opacity="0.14"/>
  </g>

  <rect x="90" y="80" width="1220" height="740" rx="28" fill="rgba(255,255,255,0.78)" stroke="rgba(180,126,145,0.22)" filter="url(#shadow)"/>
  <rect x="120" y="110" width="1160" height="680" rx="24" fill="none" stroke="rgba(200,162,77,0.45)" stroke-dasharray="10 10"/>

  <text x="700" y="210" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="54" fill="#1f1a1c" letter-spacing="-0.5">
    Online Marriage Certificate
  </text>
  <text x="700" y="258" text-anchor="middle" font-family="system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif" font-size="18" fill="rgba(31,26,28,0.72)" letter-spacing="2">
    ACHRAF ❤️ IMANE • ONLINE EDITION 2026
  </text>

  <path d="M 380 290 L 1020 290" stroke="url(#gold)" stroke-width="4" stroke-linecap="round"/>

  <text x="700" y="375" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="30" fill="rgba(31,26,28,0.88)">
    This certifies the joyful internet union of
  </text>

  <text x="700" y="465" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="62" fill="#1f1a1c">
    ${h} &amp; ${w}
  </text>

  <text x="700" y="520" text-anchor="middle" font-family="system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif" font-size="18" fill="rgba(31,26,28,0.72)">
    Ceremony date: ${escapeXml(ceremonyDate)} • Generated: ${escapeXml(createdAt)}
  </text>

  <g>
    <text x="260" y="600" font-family="system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif" font-size="16" fill="rgba(31,26,28,0.74)">
      Moment #1: ${escapeXml(firstSpoke)} — First Instagram talk
    </text>
    <text x="260" y="632" font-family="system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif" font-size="16" fill="rgba(31,26,28,0.74)">
      Moment #2: ${escapeXml(relationship)} — Relationship began
    </text>
  </g>

  <g>
    <text x="260" y="720" font-family="Georgia, 'Times New Roman', serif" font-size="20" fill="rgba(31,26,28,0.86)">Signature of Husband</text>
    <path d="M 260 732 L 620 732" stroke="rgba(180,126,145,0.35)" stroke-width="2"/>
    <text x="260" y="770" font-family="'Brush Script MT', 'Segoe Script', cursive" font-size="44" fill="#1f1a1c">${h}</text>

    <text x="780" y="720" font-family="Georgia, 'Times New Roman', serif" font-size="20" fill="rgba(31,26,28,0.86)">Signature of Wife</text>
    <path d="M 780 732 L 1140 732" stroke="rgba(180,126,145,0.35)" stroke-width="2"/>
    <text x="780" y="770" font-family="'Brush Script MT', 'Segoe Script', cursive" font-size="44" fill="#1f1a1c">${w}</text>
  </g>

  <g opacity="0.9">
    <text x="700" y="835" text-anchor="middle" font-family="system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif" font-size="14" fill="rgba(31,26,28,0.62)">
      Terms: unlimited hugs, random “I love you”, and an Italy–Morocco treaty.
    </text>
  </g>
</svg>`;
  }

  function certificatePdf({ husband, wife }) {
    const ceremonyDate = "February 18, 2026";
    const firstSpoke = "Night of 10/07/2025";
    const relationship = "19/0/2025";

    // jsPDF is loaded via CDN in index.html (window.jspdf.jsPDF)
    // @ts-ignore
    const JsPDF = window.jspdf?.jsPDF;
    if (!JsPDF) return null;

    const doc = new JsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();

    // Background
    doc.setFillColor(255, 248, 252);
    doc.rect(0, 0, pageW, pageH, "F");
    doc.setFillColor(255, 255, 255);
    doc.roundedRect(52, 48, pageW - 104, pageH - 96, 18, 18, "F");

    // Border
    doc.setDrawColor(200, 162, 77);
    doc.setLineWidth(1.2);
    doc.roundedRect(70, 66, pageW - 140, pageH - 132, 14, 14, "S");
    doc.setDrawColor(241, 181, 200);
    doc.setLineDashPattern([8, 6], 0);
    doc.roundedRect(80, 76, pageW - 160, pageH - 152, 12, 12, "S");
    doc.setLineDashPattern([], 0);

    // Title
    doc.setTextColor(31, 26, 28);
    doc.setFont("times", "bold");
    doc.setFontSize(40);
    doc.text("Online Marriage Certificate", pageW / 2, 160, { align: "center" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(13);
    doc.setTextColor(90, 78, 84);
    doc.text("ACHRAF  ♥  IMANE  •  ONLINE EDITION 2026", pageW / 2, 192, { align: "center" });

    // Accent line
    doc.setDrawColor(200, 162, 77);
    doc.setLineWidth(3);
    doc.line(pageW / 2 - 210, 214, pageW / 2 + 210, 214);

    doc.setFont("times", "normal");
    doc.setFontSize(18);
    doc.setTextColor(70, 58, 64);
    doc.text("This certifies the joyful internet union of", pageW / 2, 280, { align: "center" });

    doc.setFont("times", "bold");
    doc.setFontSize(44);
    doc.setTextColor(31, 26, 28);
    doc.text(`${husband}  &  ${wife}`, pageW / 2, 350, { align: "center" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(12);
    doc.setTextColor(90, 78, 84);
    doc.text(`Ceremony date: ${ceremonyDate}`, pageW / 2, 382, { align: "center" });

    // Moments
    doc.setFontSize(13);
    doc.setTextColor(90, 78, 84);
    doc.text(`Moment #1: ${firstSpoke} — First Instagram talk`, 120, 440);
    doc.text(`Moment #2: ${relationship} — Relationship began`, 120, 466);

    // Signatures
    doc.setTextColor(70, 58, 64);
    doc.setFont("times", "normal");
    doc.setFontSize(14);
    doc.text("Signature of Husband", 120, 560);
    doc.text("Signature of Wife", pageW - 360, 560);

    doc.setDrawColor(180, 126, 145);
    doc.setLineWidth(1);
    doc.line(120, 572, 420, 572);
    doc.line(pageW - 360, 572, pageW - 60, 572);

    doc.setFont("times", "italic");
    doc.setFontSize(28);
    doc.setTextColor(31, 26, 28);
    doc.text(husband, 120, 615);
    doc.text(wife, pageW - 360, 615);

    // Footer
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.setTextColor(110, 98, 104);
    doc.text("Terms: unlimited hugs, random “I love you”, and an Italy–Morocco treaty.", pageW / 2, pageH - 86, {
      align: "center",
    });

    return doc;
  }

  btnDownloadCert.addEventListener("click", () => {
    const husband = (sigHusband?.value || "").trim();
    const wife = (sigWife?.value || "").trim();
    if (!husband || !wife) {
      showToast("Sign the contract first (both names).");
      return;
    }
    const pdf = certificatePdf({ husband, wife });
    if (pdf) {
      pdf.save("Achraf-Imane-Marriage-Certificate-2026.pdf");
      showToast("PDF certificate downloaded.");
      return;
    }

    // Fallback (offline / CDN blocked): SVG download
    const svg = certificateSvg({ husband, wife });
    downloadBlob(
      new Blob([svg], { type: "image/svg+xml;charset=utf-8" }),
      "Achraf-Imane-Marriage-Certificate-2026.svg",
    );
    showToast("Downloaded SVG (PDF unavailable).");
  });

  // Married since counter (local time)
  const marriageStart = new Date(2026, 1, 18, 0, 0, 0);
  let marriedTimer = 0;
  function updateMarriedFor() {
    if (!marriedFor) return;
    const now = new Date();
    const diffMs = Math.max(0, now.getTime() - marriageStart.getTime());
    const totalSeconds = Math.floor(diffMs / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    marriedFor.textContent = `Married for: ${days}d ${hours}h ${minutes}m`;
  }

  updateMarriedFor();
  if (marriedFor) marriedTimer = window.setInterval(updateMarriedFor, 1000);

  // Confetti (simple canvas)
  let confettiRunning = false;
  let confettiRaf = 0;
  /** @type {{x:number,y:number,vx:number,vy:number,rot:number,vr:number,size:number,color:string,life:number}[]} */
  let pieces = [];

  function resizeCanvas() {
    if (!confettiCanvas) return;
    const dpr = window.devicePixelRatio || 1;
    confettiCanvas.width = Math.floor(window.innerWidth * dpr);
    confettiCanvas.height = Math.floor(window.innerHeight * dpr);
    const ctx = confettiCanvas.getContext("2d");
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  function startConfetti() {
    if (!confettiCanvas || confettiRunning || prefersReducedMotion) return;
    confettiRunning = true;
    const colors = ["#c8a24d", "#f1b5c8", "#f7d7e0", "#ffffff"];
    pieces = Array.from({ length: 180 }, () => ({
      x: random(0, window.innerWidth),
      y: random(-40, window.innerHeight * 0.15),
      vx: random(-1.2, 1.2),
      vy: random(2.2, 5.6),
      rot: random(0, Math.PI * 2),
      vr: random(-0.16, 0.16),
      size: random(6, 11),
      color: colors[Math.floor(Math.random() * colors.length)],
      life: random(70, 150),
    }));

    const ctx = confettiCanvas.getContext("2d");
    if (!ctx) return;

    const tick = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      pieces = pieces.filter((p) => p.life-- > 0 && p.y < window.innerHeight + 30);
      for (const p of pieces) {
        p.x += p.vx + Math.sin(p.y / 35) * 0.25;
        p.y += p.vy;
        p.rot += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.min(1, p.life / 40);
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.7);
        ctx.restore();
      }

      if (pieces.length > 0) {
        confettiRaf = requestAnimationFrame(tick);
      } else {
        confettiRunning = false;
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }
    };
    tick();
  }

  // Briefly intensify hearts after big events
  function intensifyHearts(ms) {
    if (!heartsEnabled) return;
    stopHearts();
    const fast = window.setInterval(
      () =>
        spawnHeart({
          xPct: random(5, 95),
          scale: random(0.9, 2.0),
          duration: random(4.5, 7),
        }),
      220,
    );
    window.setTimeout(() => {
      window.clearInterval(fast);
      startHearts();
    }, ms);
  }

  // Background music toggle (Web Audio “romantic instrumental” pad + arpeggio)
  let audioOn = false;
  /** @type {AudioContext|null} */
  let ac = null;
  /** @type {GainNode|null} */
  let master = null;
  /** @type {number} */
  let musicTimer = 0;

  function setMusicButton(on) {
    musicToggle.setAttribute("aria-pressed", String(on));
    const text = musicToggle.querySelector(".btn__text");
    if (text) text.textContent = `Music: ${on ? "On" : "Off"}`;
  }

  function softLimiter(ctx) {
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -22;
    comp.knee.value = 24;
    comp.ratio.value = 6;
    comp.attack.value = 0.01;
    comp.release.value = 0.25;
    return comp;
  }

  function ensureAudio() {
    if (ac && master) return;
    ac = new (window.AudioContext || window.webkitAudioContext)();
    const limiter = softLimiter(ac);
    master = ac.createGain();
    master.gain.value = 0.0;
    master.connect(limiter);
    limiter.connect(ac.destination);
  }

  function noteToHz(note) {
    return 440 * Math.pow(2, (note - 69) / 12);
  }

  function playChordPad(ctx, out, when, midiNotes, seconds) {
    const g = ctx.createGain();
    g.gain.value = 0.0001;
    g.connect(out);

    const filt = ctx.createBiquadFilter();
    filt.type = "lowpass";
    filt.frequency.value = 850;
    filt.Q.value = 0.6;
    filt.connect(g);

    const oscs = midiNotes.map((n) => {
      const o = ctx.createOscillator();
      o.type = "triangle";
      o.frequency.value = noteToHz(n);
      o.detune.value = random(-9, 9);
      o.connect(filt);
      o.start(when);
      o.stop(when + seconds);
      return o;
    });

    const gain = g.gain;
    gain.setValueAtTime(0.0001, when);
    gain.exponentialRampToValueAtTime(0.12, when + 0.7);
    gain.exponentialRampToValueAtTime(0.085, when + seconds - 0.6);
    gain.exponentialRampToValueAtTime(0.0001, when + seconds);

    window.setTimeout(() => {
      g.disconnect();
      filt.disconnect();
      oscs.forEach((o) => o.disconnect());
    }, Math.max(0, (when + seconds - ctx.currentTime) * 1000 + 50));
  }

  function playArp(ctx, out, when, midiNotes) {
    const o = ctx.createOscillator();
    o.type = "sine";
    const g = ctx.createGain();
    g.gain.value = 0.0001;

    const filt = ctx.createBiquadFilter();
    filt.type = "lowpass";
    filt.frequency.value = 1400;
    filt.Q.value = 0.9;

    o.connect(filt);
    filt.connect(g);
    g.connect(out);

    const dur = 0.22;
    const n = midiNotes[Math.floor(Math.random() * midiNotes.length)];
    o.frequency.setValueAtTime(noteToHz(n), when);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(0.07, when + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    o.start(when);
    o.stop(when + dur + 0.02);

    window.setTimeout(() => {
      o.disconnect();
      g.disconnect();
      filt.disconnect();
    }, Math.max(0, (when + dur + 0.05 - ctx.currentTime) * 1000));
  }

  function startMusic() {
    ensureAudio();
    if (!ac || !master) return;
    if (ac.state === "suspended") ac.resume();

    const ctx = ac;
    const out = master;
    const startAt = ctx.currentTime + 0.05;

    out.gain.cancelScheduledValues(ctx.currentTime);
    out.gain.setValueAtTime(Math.max(0.0001, out.gain.value), ctx.currentTime);
    out.gain.exponentialRampToValueAtTime(0.22, ctx.currentTime + 0.7);

    // Progression: Fmaj7 -> Dm7 -> Bbmaj7 -> C(add9)
    const chords = [
      [65, 69, 72, 76],
      [62, 65, 69, 72],
      [58, 62, 65, 69],
      [60, 64, 67, 74],
    ];
    let bar = 0;
    const barLen = 3.2;

    musicTimer = window.setInterval(() => {
      if (!audioOn || !ac || !master) return;
      const t = ac.currentTime + 0.08;
      const chord = chords[bar % chords.length];
      playChordPad(ac, master, t, chord, barLen);
      for (let i = 0; i < 6; i++) playArp(ac, master, t + i * 0.36, chord);
      bar++;
    }, Math.floor(barLen * 1000));

    const chord0 = chords[0];
    playChordPad(ctx, out, startAt, chord0, barLen);
    for (let i = 0; i < 6; i++) playArp(ctx, out, startAt + i * 0.36, chord0);
    bar = 1;
  }

  function stopMusic() {
    if (!ac || !master) return;
    if (musicTimer) window.clearInterval(musicTimer);
    musicTimer = 0;
    master.gain.cancelScheduledValues(ac.currentTime);
    master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), ac.currentTime);
    master.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.5);
  }

  musicToggle.addEventListener("click", () => {
    audioOn = !audioOn;
    setMusicButton(audioOn);
    if (audioOn) {
      try {
        startMusic();
        showToast("Romantic mode: ON");
      } catch {
        audioOn = false;
        setMusicButton(false);
        showToast("Music couldn’t start on this browser.");
      }
    } else {
      stopMusic();
      showToast("Music: OFF");
    }
  });

  setMusicButton(false);

  // Cleanup
  window.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      stopHearts();
      stopPetals();
      if (audioOn) stopMusic();
      if (confettiRaf) cancelAnimationFrame(confettiRaf);
      confettiRaf = 0;
      confettiRunning = false;
      if (marriedTimer) window.clearInterval(marriedTimer);
      marriedTimer = 0;
    } else {
      startHearts();
      startPetals();
      if (audioOn) startMusic();
      updateMarriedFor();
      if (marriedFor && !marriedTimer) marriedTimer = window.setInterval(updateMarriedFor, 1000);
    }
  });
})();
