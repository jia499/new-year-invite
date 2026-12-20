const envelopeGate = document.getElementById('envelopeGate');
const openEnvelopeBtn = document.getElementById('openEnvelopeBtn');
const invitePage = document.getElementById('invitePage');

const musicBtn = document.getElementById('musicBtn');
const musicDisc = document.getElementById('musicDisc');
const musicLabel = document.getElementById('musicLabel');
const bgAudio = document.getElementById('bgAudio');

const rsvpForm = document.getElementById('rsvpForm');
const submitBtn = document.getElementById('submitBtn');
const formStatus = document.getElementById('formStatus');
const backTopBtn = document.getElementById('backTopBtn');

function openInvitation() {
  if (!envelopeGate || !invitePage) return;

  envelopeGate.classList.add('fade-out');
  setTimeout(() => {
    envelopeGate.classList.add('hidden');
    invitePage.classList.remove('hidden');
    invitePage.style.display = 'flex';
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, 350);
}

if (openEnvelopeBtn) {
  openEnvelopeBtn.addEventListener('click', openInvitation);
}

if (envelopeGate) {
  envelopeGate.addEventListener('click', (e) => {
    if (e.target === envelopeGate) openInvitation();
  });
}

let isPlaying = false;
let audioCtx = null;
let chimeTimer = null;

function stopSoftChime() {
  if (chimeTimer) {
    clearInterval(chimeTimer);
    chimeTimer = null;
  }
}

function playSoftChime() {
  stopSoftChime();

  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;

  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }

  const notes = [523.25, 659.25, 783.99, 1046.5];
  let step = 0;

  const triggerNote = () => {
    if (!isPlaying || !audioCtx) return;

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(notes[step % notes.length], now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.04, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(now);
    osc.stop(now + 1.5);
    step += 1;
  };

  triggerNote();
  chimeTimer = setInterval(triggerNote, 1300);
}

if (musicBtn && bgAudio) {
  musicBtn.addEventListener('click', async () => {
    try {
      if (!isPlaying) {
        isPlaying = true;
        musicDisc?.classList.add('spinning');
        if (musicLabel) musicLabel.textContent = 'PAUSE';

        try {
          await bgAudio.play();
        } catch {
          playSoftChime();
        }
      } else {
        isPlaying = false;
        bgAudio.pause();
        stopSoftChime();
        musicDisc?.classList.remove('spinning');
        if (musicLabel) musicLabel.textContent = 'TAP FOR MUSIC';
      }
    } catch {
      isPlaying = false;
      stopSoftChime();
      musicDisc?.classList.remove('spinning');
      if (musicLabel) musicLabel.textContent = 'TAP FOR MUSIC';
      if (formStatus) {
        formStatus.textContent = 'Хөгжим эхлүүлэхэд алдаа гарлаа.';
      }
    }
  });
}

if (rsvpForm) {
  rsvpForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const actionUrl = rsvpForm.getAttribute('action');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'SENDING...';
    }
    if (formStatus) formStatus.textContent = '';

    const formData = new FormData(rsvpForm);

    try {
      await fetch(actionUrl, {
        method: 'POST',
        mode: 'no-cors',
        body: formData,
      });

      if (formStatus) {
        formStatus.textContent = 'Баярлалаа! Таны мэдээлэл амжилттай бүртгэгдлээ.';
      }
      rsvpForm.reset();
    } catch {
      if (formStatus) {
        formStatus.textContent = 'Илгээхэд алдаа гарлаа. Дахин оролдоно уу.';
      }
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'RSVP HERE';
      }
    }
  });
}

if (backTopBtn) {
  backTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* Арын дэвсгэрийн алтлаг/ягаан оч хөдөлгөөн */
const canvas = document.getElementById('sparkleCanvas');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (canvas && !prefersReducedMotion) {
  const ctx = canvas.getContext('2d');
  let width = 0;
  let height = 0;
  let particles = [];

  function createParticles() {
    const count = Math.min(48, Math.max(24, Math.floor((width * height) / 24000)));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.9 + Math.random() * 2.2,
      vy: 0.18 + Math.random() * 0.45,
      vx: (Math.random() - 0.5) * 0.25,
      phase: Math.random() * Math.PI * 2,
      speed: 0.015 + Math.random() * 0.025,
      gold: Math.random() > 0.45,
    }));
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    createParticles();
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);

    for (const p of particles) {
      p.y -= p.vy;
      p.x += p.vx + Math.sin(p.phase) * 0.12;
      p.phase += p.speed;

      if (p.y < -12) {
        p.y = height + 12;
        p.x = Math.random() * width;
      }
      if (p.x < -12) p.x = width + 12;
      if (p.x > width + 12) p.x = -12;

      const alpha = 0.2 + ((Math.sin(p.phase) + 1) / 2) * 0.65;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.gold
        ? `rgba(244, 215, 162, ${alpha})`
        : `rgba(215, 165, 174, ${alpha})`;
      ctx.fill();
    }

    requestAnimationFrame(draw);
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });
  requestAnimationFrame(draw);
}
