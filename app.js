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

openEnvelopeBtn.addEventListener('click', () => {
  envelopeGate.classList.add('fade-out');
  setTimeout(() => {
    envelopeGate.classList.add('hidden');
    invitePage.classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, 450);
});

let isPlaying = false;
musicBtn.addEventListener('click', async () => {
  try {
    if (!isPlaying) {
      await bgAudio.play();
      isPlaying = true;
      musicDisc.classList.add('spinning');
      musicLabel.textContent = 'PAUSE';
    } else {
      bgAudio.pause();
      isPlaying = false;
      musicDisc.classList.remove('spinning');
      musicLabel.textContent = 'TAP FOR MUSIC';
    }
  } catch {
    formStatus.textContent = 'Хөгжим тоглуулахын тулд repo-д music.mp3 файл нэмнэ үү.';
  }
});

rsvpForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const actionUrl = rsvpForm.getAttribute('action');
  submitBtn.disabled = true;
  submitBtn.textContent = 'SENDING...';
  formStatus.textContent = '';

  const formData = new FormData(rsvpForm);

  try {
    await fetch(actionUrl, {
      method: 'POST',
      mode: 'no-cors',
      body: formData,
    });

    formStatus.textContent = 'Баярлалаа! Таны мэдээлэл амжилттай бүртгэгдлээ.';
    rsvpForm.reset();
  } catch {
    formStatus.textContent = 'Илгээхэд алдаа гарлаа. Дахин оролдоно уу.';
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'RSVP HERE';
  }
});

backTopBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});
