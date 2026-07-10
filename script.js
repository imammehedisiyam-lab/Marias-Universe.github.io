(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* =====================================================
     1. GALAXY BACKGROUND — layered 2D starfield w/ parallax
     ===================================================== */
  const galaxyCanvas = document.getElementById('galaxy-canvas');
  const gctx = galaxyCanvas.getContext('2d');
  let gw, gh, dpr;
  let stars = [];
  let galaxyDots = [];
  let pointer = { x: 0.5, y: 0.5 };
  let scrollFrac = 0;

  function sizeCanvas(canvas, ctx) {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth, h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { w, h };
  }

  function buildGalaxy() {
    const { w, h } = sizeCanvas(galaxyCanvas, gctx);
    gw = w; gh = h;

    // starfield, 3 depth layers for parallax
    stars = [];
    const count = Math.floor((w * h) / 2600);
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.4 + 0.25,
        depth: Math.random() * 0.8 + 0.2,
        tw: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.02 + 0.005
      });
    }

    // spiral galaxy dust — polar particle swirl, gives a "3D galaxy" core
    galaxyDots = [];
    const cx = w * 0.5, cy = h * 0.42;
    const arms = 3;
    const dotCount = Math.min(1400, Math.floor((w * h) / 900));
    for (let i = 0; i < dotCount; i++) {
      const arm = i % arms;
      const t = Math.random();
      const angle = t * Math.PI * 4 + (arm * (Math.PI * 2 / arms));
      const radius = t * Math.min(w, h) * 0.42 * (0.35 + Math.random() * 0.65);
      const jitter = (Math.random() - 0.5) * 40 * (1 - t * 0.6);
      galaxyDots.push({
        baseAngle: angle,
        radius,
        jitter,
        cx, cy,
        size: Math.random() * 1.6 + 0.4,
        hueMix: Math.random(),
        speed: (0.00025 + Math.random() * 0.00035) * (arm % 2 === 0 ? 1 : -1)
      });
    }
  }

  let galaxyRotation = 0;

  function drawGalaxy(time) {
    gctx.clearRect(0, 0, gw, gh);

    const px = (pointer.x - 0.5) * 18;
    const py = (pointer.y - 0.5) * 18;

    // twinkling stars, parallax by depth + gentle scroll drift
    for (const s of stars) {
      const tw = 0.55 + Math.sin(time * s.speed + s.tw) * 0.45;
      const offX = px * s.depth;
      const offY = py * s.depth + scrollFrac * 40 * s.depth;
      gctx.beginPath();
      gctx.fillStyle = `rgba(249,245,255,${tw * 0.9})`;
      gctx.arc(s.x + offX, (s.y + offY) % gh, s.r, 0, Math.PI * 2);
      gctx.fill();
    }

    // rotating spiral galaxy core
    galaxyRotation += reduceMotion ? 0 : 0.06;
    gctx.save();
    for (const d of galaxyDots) {
      const ang = d.baseAngle + galaxyRotation * d.speed;
      const x = d.cx + Math.cos(ang) * d.radius + d.jitter + px * 0.4;
      const y = d.cy + Math.sin(ang) * d.radius * 0.55 + d.jitter * 0.5 + py * 0.4;
      const r = 200 - d.hueMix * 60;
      const g = 150 + d.hueMix * 40;
      const b = 255 - d.hueMix * 30;
      gctx.beginPath();
      gctx.fillStyle = `rgba(${r|0},${g|0},${b|0},0.55)`;
      gctx.arc(x, y, d.size, 0, Math.PI * 2);
      gctx.fill();
    }
    // core glow
    const coreGrad = gctx.createRadialGradient(gw*0.5+px*0.4, gh*0.42+py*0.4, 0, gw*0.5+px*0.4, gh*0.42+py*0.4, 120);
    coreGrad.addColorStop(0, 'rgba(242,193,78,0.28)');
    coreGrad.addColorStop(1, 'rgba(242,193,78,0)');
    gctx.fillStyle = coreGrad;
    gctx.beginPath();
    gctx.arc(gw*0.5+px*0.4, gh*0.42+py*0.4, 120, 0, Math.PI*2);
    gctx.fill();
    gctx.restore();

    requestAnimationFrame(drawGalaxy);
  }

  buildGalaxy();
  requestAnimationFrame(drawGalaxy);

  window.addEventListener('resize', buildGalaxy);
  window.addEventListener('pointermove', (e) => {
    pointer.x = e.clientX / window.innerWidth;
    pointer.y = e.clientY / window.innerHeight;
  });
  window.addEventListener('scroll', () => {
    const max = document.body.scrollHeight - window.innerHeight;
    scrollFrac = max > 0 ? window.scrollY / max : 0;
  }, { passive: true });


  /* =====================================================
     2. FX CANVAS — shooting stars, fireworks, sparkles
     ===================================================== */
  const fxCanvas = document.getElementById('fx-canvas');
  const fctx = fxCanvas.getContext('2d');
  let fw, fh;
  let particles = [];
  let shootingStars = [];

  function sizeFx() { const d = sizeCanvas(fxCanvas, fctx); fw = d.w; fh = d.h; }
  sizeFx();
  window.addEventListener('resize', sizeFx);

  function spawnShootingStar() {
    const startX = Math.random() * fw * 0.6 + fw * 0.2;
    shootingStars.push({
      x: startX, y: -10,
      vx: -4 - Math.random() * 3,
      vy: 5 + Math.random() * 2,
      life: 1
    });
  }
  function scheduleShootingStar() {
    if (reduceMotion) return;
    setTimeout(() => {
      spawnShootingStar();
      scheduleShootingStar();
    }, 4000 + Math.random() * 6000);
  }
  scheduleShootingStar();

  function burstFirework(x, y, hue) {
    const count = 46;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.2;
      const speed = 2.4 + Math.random() * 3.2;
      particles.push({
        type: 'firework',
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        decay: 0.008 + Math.random() * 0.012,
        color: hue,
        size: Math.random() * 2 + 1.4,
        gravity: 0.03
      });
    }
  }

  function celebrationFireworks(originX, originY) {
    if (reduceMotion) {
      burstFirework(originX ?? fw * 0.5, originY ?? fh * 0.4, 'gold');
      return;
    }
    const colors = ['gold', 'rose', 'ice'];
    let i = 0;
    const total = 5;
    const interval = setInterval(() => {
      const x = i === 0 && originX != null ? originX : fw * (0.25 + Math.random() * 0.5);
      const y = i === 0 && originY != null ? originY : fh * (0.2 + Math.random() * 0.3);
      burstFirework(x, y, colors[i % colors.length]);
      i++;
      if (i >= total) clearInterval(interval);
    }, 260);
  }

  function colorFor(name, alpha) {
    switch (name) {
      case 'gold': return `rgba(242,193,78,${alpha})`;
      case 'rose': return `rgba(255,111,145,${alpha})`;
      case 'ice': return `rgba(125,211,252,${alpha})`;
      default: return `rgba(249,245,255,${alpha})`;
    }
  }

  function drawFx() {
    fctx.clearRect(0, 0, fw, fh);

    // shooting stars
    for (let i = shootingStars.length - 1; i >= 0; i--) {
      const s = shootingStars[i];
      s.x += s.vx; s.y += s.vy; s.life -= 0.012;
      if (s.life <= 0 || s.y > fh + 20) { shootingStars.splice(i, 1); continue; }
      fctx.save();
      fctx.strokeStyle = `rgba(249,245,255,${s.life})`;
      fctx.lineWidth = 2;
      fctx.beginPath();
      fctx.moveTo(s.x, s.y);
      fctx.lineTo(s.x - s.vx * 4, s.y - s.vy * 4);
      fctx.stroke();
      fctx.restore();
    }

    // firework particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx; p.y += p.vy; p.vy += p.gravity; p.life -= p.decay;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      fctx.beginPath();
      fctx.fillStyle = colorFor(p.color, p.life);
      fctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      fctx.fill();
    }

    requestAnimationFrame(drawFx);
  }
  requestAnimationFrame(drawFx);


  /* =====================================================
     3. FLOATING HEARTS / ROSES / SPARKLES (DOM layer)
     ===================================================== */
  const FLOATIES = ['\u2764\uFE0F', '\uD83C\uDF39', '\u2728'];
  function spawnFloatie() {
    if (reduceMotion) return;
    const el = document.createElement('span');
    el.className = 'floatie';
    el.textContent = FLOATIES[Math.floor(Math.random() * FLOATIES.length)];
    const startX = Math.random() * window.innerWidth;
    const drift = (Math.random() - 0.5) * 160;
    const duration = 9000 + Math.random() * 6000;
    const size = 0.9 + Math.random() * 1.3;
    el.style.left = startX + 'px';
    el.style.top = (window.innerHeight + 40) + 'px';
    el.style.fontSize = size + 'rem';
    document.body.appendChild(el);

    const anim = el.animate([
      { transform: 'translate(0, 0) rotate(0deg)', opacity: 0 },
      { transform: `translate(${drift * 0.3}px, -${window.innerHeight * 0.35}px) rotate(${drift > 0 ? 15 : -15}deg)`, opacity: 0.9, offset: 0.15 },
      { transform: `translate(${drift}px, -${window.innerHeight * 1.15}px) rotate(${drift > 0 ? -20 : 20}deg)`, opacity: 0 }
    ], { duration, easing: 'ease-out' });
    anim.onfinish = () => el.remove();
  }
  function scheduleFloaties() {
    if (reduceMotion) return;
    spawnFloatie();
    setTimeout(scheduleFloaties, 900 + Math.random() * 900);
  }
  scheduleFloaties();


  /* =====================================================
     4. WELCOME SEQUENCE
     ===================================================== */
  const welcomeScreen = document.getElementById('welcome-screen');
  const enterBtn = document.getElementById('enter-btn');
  const site = document.getElementById('site');
  const musicBtn = document.getElementById('music-toggle');
  const audio = document.getElementById('bg-audio');

  function enterSite() {
    welcomeScreen.classList.add('hidden');
    site.hidden = false;
    musicBtn.classList.add('visible');
    document.body.style.overflow = '';
    // attempt autoplay softly muted-first is unreliable cross-browser;
    // we simply reveal the control and let the visitor start music themselves.
    setTimeout(() => welcomeScreen.remove(), 1600);
  }
  document.body.style.overflow = 'hidden';
  enterBtn.addEventListener('click', enterSite);


  /* =====================================================
     5. MUSIC TOGGLE
     ===================================================== */
  let musicPlaying = false;
  musicBtn.addEventListener('click', () => {
    if (!musicPlaying) {
      audio.play().then(() => {
        musicPlaying = true;
        musicBtn.classList.add('playing');
        musicBtn.querySelector('.music-label').textContent = 'pause';
        musicBtn.setAttribute('aria-label', 'Pause background music');
      }).catch(() => {
        musicBtn.querySelector('.music-label').textContent = 'add music.mp3';
      });
    } else {
      audio.pause();
      musicPlaying = false;
      musicBtn.classList.remove('playing');
      musicBtn.querySelector('.music-label').textContent = 'music';
      musicBtn.setAttribute('aria-label', 'Play background music');
    }
  });


  /* =====================================================
     6. GIFT BOX
     ===================================================== */
  const giftBox = document.getElementById('gift-box');
  const giftHint = document.getElementById('gift-hint');
  let giftOpened = false;

  giftBox.addEventListener('click', () => {
    if (giftOpened) return;
    giftOpened = true;
    giftBox.classList.add('opened');
    giftHint.textContent = 'a whole universe of love, unwrapped';
    const rect = giftBox.getBoundingClientRect();
    celebrationFireworks(rect.left + rect.width / 2, rect.top);
    // extra initial burst right at the box
    burstFirework(rect.left + rect.width / 2, rect.top, 'rose');
  });


  /* =====================================================
     7. TYPING LETTER
     ===================================================== */
  const LETTER = `Maria,

If friendship were made of stars, ours would be a whole constellation by now — bright, a little chaotic, and impossible to mistake for anyone else's.

Thank you for every late-night call, every "you have to see this," every time you showed up without needing to be asked twice. You make ordinary days feel like something worth remembering.

This little universe is just a small way of saying: I see you, I appreciate you, and I'm endlessly grateful you're in my life.

Here's to many more memories, mapped out in stars.

With all my heart,
Siyam`;

  const typedEl = document.getElementById('typed-letter');
  const skipBtn = document.getElementById('skip-typing');
  let typingStarted = false;
  let typingTimer = null;

  function typeLetter() {
    if (typingStarted) return;
    typingStarted = true;
    let i = 0;
    typedEl.textContent = '';
    const cursor = document.createElement('span');
    cursor.className = 'cursor';
    typedEl.appendChild(cursor);

    function step() {
      if (i >= LETTER.length) { return; }
      const textNode = document.createTextNode(LETTER[i]);
      typedEl.insertBefore(textNode, cursor);
      i++;
      const char = LETTER[i - 1];
      const delay = char === '\n' ? 220 : (Math.random() * 18 + 14);
      typingTimer = setTimeout(step, reduceMotion ? 0 : delay);
    }
    step();
  }

  function finishLetterInstantly() {
    clearTimeout(typingTimer);
    typedEl.textContent = LETTER;
    typingStarted = true;
  }
  skipBtn.addEventListener('click', finishLetterInstantly);


  /* =====================================================
     8. SCROLL REVEALS
     ===================================================== */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.transition = 'opacity 1.1s var(--ease-cinema), transform 1.1s var(--ease-cinema)';
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        if (entry.target.id === 'letter') typeLetter();
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.35 });

  ['hero', 'gift', 'letter', 'gallery', 'finale'].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.style.opacity = '0';
    el.style.transform = 'translateY(28px)';
    revealObserver.observe(el);
  });

  const galleryObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, idx) => {
      if (entry.isIntersecting) {
        entry.target.style.transition = `opacity .7s ease ${idx * 0.06}s, transform .7s var(--ease-cinema) ${idx * 0.06}s`;
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        galleryObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });
  document.querySelectorAll('.gallery-item').forEach(item => {
    item.style.opacity = '0';
    item.style.transform = 'translateY(20px)';
    galleryObserver.observe(item);
  });

})();
