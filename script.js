/* ==========================================================================
   HAPPY BIRTHDAY - SPOTIFY PLAYER SCRIPT (CLEAN & COMPLETE)
   ========================================================================== */

// ข้อมูลสำหรับป๊อปอัปความทรงจำ (อัปเดตรูปภาพให้ตรงตามที่คุณตั้งไว้ใน HTML)
const memoriesData = {
  track1: {
    title: "Track 01: HBD TO J 😊",
    image: "03.jpg",
    text: "สุขสันต์วันเกิดนะครับ ปีนี้ก็โตขึ้นมาอีกแล้วน้าา ขอให้มีความสุขมากๆ สุขาพแข็งแรง ไม่ป่วย ขอให้ได้กินของอร่อยๆทุกวันเลย อยู่กับผมไปนานๆนะ"
  },
  track2: {
    title: "Track 02:Photo Booth 📸",
    image: "04.jpg",
    text: "ไม่มีอะไร แค่อยากจะบอกว่า photo booth รูปนี้น่ารักสุดผมชอบรูปนี้😊 "
  },
  track3: {
    title: "Track 03:😍",
    image: "002.jpg",
    text: "ขอให้พี่ประสบความสำเร็จกับการงานนะ ผมเป็นกำลังใจให้พี่เสมอนะ✌️"
  },
  track4: {
    title: "Track 04:  💌",
    video: "01.mp4",
    text: "Happy Birthday my love! ขอให้มีความสุขนะ ถึงอาจจะโตไม่ทันแต่ตอนนี้ก็ได้เจอกันแล้วนะ ผมรักพี่ที่สุดเลยนะ 💕"
  }
};

// Global State
let isPlaying = false;
let isDragging = false;
let audioProgressInterval = null;

// DOM Elements
const introScreen = document.getElementById('introScreen');
const bgMusic = document.getElementById('bgMusic');
const playPauseBtn = document.getElementById('playPauseBtn');
const playIcon = document.getElementById('playIcon');
const progressBar = document.getElementById('progressBar');
const progressBarBg = document.getElementById('progressBarBg');
const currentTimeEl = document.getElementById('currentTime');
const durationTimeEl = document.getElementById('durationTime');
const likeBtn = document.getElementById('likeBtn');
const memoryModal = document.getElementById('memoryModal');
const modalBody = document.getElementById('modalBody');

// เริ่มทำงานเมื่อกดปุ่มหน้า Intro
function startApp() {
  introScreen.classList.add('hide');
  toggleAudio();
}

// ควบคุมการ เล่น/หยุด เพลง
function toggleAudio() {
  if (!isPlaying) {
    bgMusic.play().then(() => {
      isPlaying = true;
      playIcon.className = "fa-solid fa-pause";
      startProgressBar();
    }).catch(err => {
      console.log("Audio play failed (waiting for user gesture):", err);
      isPlaying = true;
      playIcon.className = "fa-solid fa-pause";
      startProgressBar();
    });
  } else {
    bgMusic.pause();
    isPlaying = false;
    playIcon.className = "fa-solid fa-play";
    clearInterval(audioProgressInterval);
  }
}

// แถบเวลา (Progress Bar) วิ่งตามความยาวเพลงจริง
function startProgressBar() {
  clearInterval(audioProgressInterval);
  audioProgressInterval = setInterval(() => {
    if (bgMusic.duration && !isNaN(bgMusic.duration) && !isDragging) {
      const percent = (bgMusic.currentTime / bgMusic.duration) * 100;
      progressBar.style.width = percent + '%';
      currentTimeEl.textContent = formatTime(bgMusic.currentTime);
      durationTimeEl.textContent = formatTime(bgMusic.duration);
    }
  }, 200);
}

// กดย้อนกลับ 10 วินาที
function rewindAudio() {
  if (bgMusic) {
    bgMusic.currentTime = Math.max(0, bgMusic.currentTime - 10);
    updateProgressImmediately();
  }
}

// กดข้ามไปข้างหน้า 10 วินาที
function forwardAudio() {
  if (bgMusic && bgMusic.duration) {
    bgMusic.currentTime = Math.min(bgMusic.duration, bgMusic.currentTime + 10);
    updateProgressImmediately();
  }
}

// ฟังก์ชันคำนวณตำแหน่งการแตะ/ลากเพลง
function seekAudioByEvent(e) {
  if (bgMusic && bgMusic.duration) {
    const rect = progressBarBg.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    let clickX = clientX - rect.left;
    clickX = Math.max(0, Math.min(clickX, rect.width));
    
    const percentage = clickX / rect.width;
    const seekTime = percentage * bgMusic.duration;
    
    progressBar.style.width = (percentage * 100) + '%';
    currentTimeEl.textContent = formatTime(seekTime);
    return seekTime;
  }
  return 0;
}

// การรับ Event กรอเพลงบนแถบเวลา (รองรับทั้งนิ้วลากบนมือถือ และเมาส์บนคอม)
if (progressBarBg) {
  progressBarBg.addEventListener('click', (e) => {
    const seekTime = seekAudioByEvent(e);
    if (bgMusic && bgMusic.duration) {
      bgMusic.currentTime = seekTime;
    }
  });

  // Touch Events (มือถือ)
  progressBarBg.addEventListener('touchstart', (e) => {
    isDragging = true;
    seekAudioByEvent(e);
  });

  window.addEventListener('touchmove', (e) => {
    if (isDragging) {
      seekAudioByEvent(e);
    }
  });

  window.addEventListener('touchend', (e) => {
    if (isDragging) {
      isDragging = false;
      const seekTime = seekAudioByEvent(e.changedTouches ? e.changedTouches[0] : e);
      if (bgMusic && bgMusic.duration) {
        bgMusic.currentTime = seekTime;
      }
    }
  });

  // Mouse Events (คอมพิวเตอร์)
  progressBarBg.addEventListener('mousedown', (e) => {
    isDragging = true;
    seekAudioByEvent(e);
  });

  window.addEventListener('mousemove', (e) => {
    if (isDragging) {
      seekAudioByEvent(e);
    }
  });

  window.addEventListener('mouseup', (e) => {
    if (isDragging) {
      isDragging = false;
      const seekTime = seekAudioByEvent(e);
      if (bgMusic && bgMusic.duration) {
        bgMusic.currentTime = seekTime;
      }
    }
  });
}

// อัปเดตการแสดงเวลาทันทีหลังกดกรอ
function updateProgressImmediately() {
  if (bgMusic.duration) {
    const percent = (bgMusic.currentTime / bgMusic.duration) * 100;
    progressBar.style.width = percent + '%';
    currentTimeEl.textContent = formatTime(bgMusic.currentTime);
  }
}

// แปลงวินาทีเป็นรูปแบบ MM:SS
function formatTime(seconds) {
  const min = Math.floor(seconds / 60);
  const sec = Math.floor(seconds % 60);
  return `${min}:${sec < 10 ? '0' : ''}${sec}`;
}

// กดปุ่ม Like หัวใจ
function toggleLike() {
  likeBtn.classList.toggle('liked');
  const icon = likeBtn.querySelector('i');
  if (likeBtn.classList.contains('liked')) {
    icon.className = "fa-solid fa-heart";
  } else {
    icon.className = "fa-regular fa-heart";
  }
}

// เปิด Modal ความทรงจำ
function openMemoryModal(trackKey) {
  const data = memoriesData[trackKey];
  if (!data) return;

  modalBody.innerHTML = `
    <div class="modal-img-wrapper">
      <img src="${data.image}" alt="Memory Photo">
    </div>
    <h3 class="modal-title">${data.title}</h3>
    <p class="modal-text">${data.text}</p>
  `;

  memoryModal.classList.add('active');
}

// ปิด Modal ความทรงจำ
function closeMemoryModal() {
  memoryModal.classList.remove('active');
}

// ปิด Modal เมื่อคลิกด้านนอกการ์ด
memoryModal.addEventListener('click', (e) => {
  if (e.target === memoryModal) {
    closeMemoryModal();
  }
});






// Open Memory Modal (รองรับทั้งรูปภาพและวิดีโอ)
function openMemoryModal(trackKey) {
  const data = memoriesData[trackKey];
  if (!data) return;

  // ตรวจสอบว่ามีวิดีโอหรือไม่ ถ้ามีให้ใช้แท็ก <video> ถ้าไม่มีให้ใช้ <img>
  let mediaHTML = '';
  if (data.video) {
    mediaHTML = `
      <div class="modal-img-wrapper">
        <video autoplay loop muted playsinline style="width:100%; display:block; border-radius:12px;">
          <source src="${data.video}" type="video/mp4">
        </video>
      </div>`;
  } else {
    mediaHTML = `
      <div class="modal-img-wrapper">
        <img src="${data.image}" alt="Memory Photo">
      </div>`;
  }

  modalBody.innerHTML = `
    ${mediaHTML}
    <h3 class="modal-title">${data.title}</h3>
    <p class="modal-text">${data.text}</p>
  `;

  memoryModal.classList.add('active');
}