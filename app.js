/**
 * Little Love Note - Interactive Birthday Scrapbook App
 * Recreation of https://littlelovenote.my.canva.site/
 */

(function () {
  'use strict';

  // Constants
  const CANVAS_WIDTH = 796;
  const COVER_BASE_HEIGHT = 812;
  const SEC1_HEIGHT = 716.68;
  const SEC2_HEIGHT = 1179.33;
  const SEC3_HEIGHT = 587.40;
  const FOOTER_HEIGHT = 0;

  // DOM Elements
  const coverScreen = document.getElementById('cover-screen');
  const contentScreen = document.getElementById('content-screen');
  const floatingNavBar = document.getElementById('floating-nav-bar');
  const coverWrapper = document.getElementById('cover-wrapper');
  const contentScaler = document.getElementById('content-scaler');
  const cardContainer = document.getElementById('cover-card-container');
  const coverGroup = document.getElementById('cover-group');
  const musicToggleBtn = document.getElementById('music-toggle-btn');
  const musicTitleText = document.getElementById('music-title');
  const backToCoverBtn = document.getElementById('back-to-cover-btn');
  const cassetteWrap = document.getElementById('sec3-cassette-wrap');
  const ytIframe = document.getElementById('yt-player-frame');

  let isPlaying = false;
  let audioCtx = null;
  let synthMelodyPlaying = false;

  // ==========================================
  // 1. Responsive Scaling Engine (Pixel Perfect)
  // ==========================================
  function updateScaling() {
    const windowWidth = window.innerWidth;
    const windowHeight = window.innerHeight;

    let scale = 1;
    if (windowWidth < CANVAS_WIDTH) {
      scale = windowWidth / CANVAS_WIDTH;
    }

    // Scale cover wrapper
    if (coverWrapper) {
      let coverScale = scale;
      if (windowHeight < COVER_BASE_HEIGHT * scale) {
        coverScale = Math.min(scale, (windowHeight - 60) / COVER_BASE_HEIGHT);
      }
      coverWrapper.style.transform = `scale(${coverScale})`;
    }

    // Scale content pages
    if (contentScaler) {
      contentScaler.style.transform = `scale(${scale})`;
      const totalBaseHeight = SEC1_HEIGHT + SEC2_HEIGHT + SEC3_HEIGHT + FOOTER_HEIGHT;
      const contentWrapper = document.getElementById('content-wrapper');
      if (contentWrapper) {
        contentWrapper.style.height = `${totalBaseHeight * scale}px`;
      }
    }
  }

  window.addEventListener('resize', updateScaling);
  window.addEventListener('orientationchange', updateScaling);

  // ==========================================
  // 2. Sound Effects & Music via Web Audio API
  // ==========================================
  function getAudioContext() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return audioCtx;
  }

  function playCardChime() {
    try {
      const ctx = getAudioContext();
      const now = ctx.currentTime;
      // Gentle romantic chime chords
      const freqs = [369.99, 440.00, 554.37, 739.99];
      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);

        gain.gain.setValueAtTime(0, now + idx * 0.08);
        gain.gain.linearRampToValueAtTime(0.12, now + idx * 0.08 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 1.2);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 1.3);
      });
    } catch (e) {}
  }

  // Acoustic synth melody completely removed per request so only YouTube audio plays
  function startAcousticMelody() {}
  function stopAcousticMelody() {}

  // ==========================================
  // 3. Heart Burst Particles on Click
  // ==========================================
  function spawnHeartBurst(x, y) {
    const colors = ['#e63946', '#ff758f', '#ffb3c1', '#ffffff', '#c9184a'];
    for (let i = 0; i < 18; i++) {
      const heart = document.createElement('div');
      heart.innerHTML = '♡';
      heart.style.position = 'fixed';
      heart.style.left = `${x}px`;
      heart.style.top = `${y}px`;
      heart.style.fontSize = `${Math.floor(Math.random() * 16 + 14)}px`;
      heart.style.color = colors[Math.floor(Math.random() * colors.length)];
      heart.style.pointerEvents = 'none';
      heart.style.zIndex = '999999';
      heart.style.transition = 'all 1s cubic-bezier(0.16, 1, 0.3, 1)';
      document.body.appendChild(heart);

      const angle = Math.random() * Math.PI * 2;
      const velocity = Math.random() * 120 + 60;
      const dx = Math.cos(angle) * velocity;
      const dy = Math.sin(angle) * velocity - 40;

      requestAnimationFrame(() => {
        heart.style.transform = `translate(${dx}px, ${dy}px) scale(${Math.random() * 0.5 + 0.8}) rotate(${Math.random() * 60 - 30}deg)`;
        heart.style.opacity = '0';
      });

      setTimeout(() => {
        heart.remove();
      }, 1000);
    }
  }

  // Ambient floating background particles
  function initAmbientParticles() {
    const container = document.getElementById('cover-particles');
    if (!container) return;

    for (let i = 0; i < 15; i++) {
      const p = document.createElement('div');
      p.className = 'floating-particle';
      const size = Math.random() * 8 + 6;
      p.style.width = `${size}px`;
      p.style.height = `${size}px`;
      p.style.left = `${Math.random() * 100}%`;
      p.style.background = Math.random() > 0.5 ? 'rgba(255, 180, 190, 0.45)' : 'rgba(255, 255, 255, 0.35)';
      p.style.animationDuration = `${Math.random() * 5 + 6}s`;
      p.style.animationDelay = `${Math.random() * 4}s`;
      container.appendChild(p);
    }
  }

  // ==========================================
  // 4. Page 1 -> Page 2 Transition
  // ==========================================
  let isTransitioning = false;

  function openCoverAndEnter(e) {
    if (isTransitioning) return;
    isTransitioning = true;

    const clickX = e && e.clientX ? e.clientX : window.innerWidth / 2;
    const clickY = e && e.clientY ? e.clientY : window.innerHeight / 2;

    playCardChime();
    spawnHeartBurst(clickX, clickY);

    if (cardContainer) {
      cardContainer.classList.add('card-open');
    }

    setTimeout(() => {
      coverScreen.classList.add('fade-out');

      setTimeout(() => {
        coverScreen.classList.add('hidden');
        coverScreen.classList.remove('fade-out');

        contentScreen.classList.remove('hidden');
        contentScreen.classList.add('fade-in');
        
        if (floatingNavBar) {
          floatingNavBar.classList.add('active');
        }

        window.scrollTo({ top: 0, behavior: 'instant' });
        updateScaling();

        // Start music on enter
        playSong();

        isTransitioning = false;
      }, 600);
    }, 700);
  }

  function returnToCover() {
    contentScreen.classList.add('fade-out');
    if (floatingNavBar) {
      floatingNavBar.classList.remove('active');
    }

    setTimeout(() => {
      contentScreen.classList.add('hidden');
      contentScreen.classList.remove('fade-out', 'fade-in');

      if (cardContainer) {
        cardContainer.classList.remove('card-open');
      }

      coverScreen.classList.remove('hidden');
      coverScreen.classList.add('fade-in');
      updateScaling();
    }, 500);
  }

  // ==========================================
  // 5. Music Player Control
  // ==========================================
  function setMusicState(playing) {
    isPlaying = playing;
    const btn = document.getElementById('music-toggle-btn');
    const cassette = document.getElementById('sec3-cassette-wrap');

    if (playing) {
      if (btn) btn.classList.add('playing');
      if (cassette) cassette.classList.add('playing');
      if (musicTitleText) musicTitleText.textContent = 'Adore You ♪';
    } else {
      if (btn) btn.classList.remove('playing');
      if (cassette) cassette.classList.remove('playing');
      if (musicTitleText) musicTitleText.textContent = 'Play Music';
    }
  }

  function toggleMusic() {
    if (isPlaying) {
      pauseSong();
    } else {
      playSong();
    }
  }

  function playSong() {
    setMusicState(true);
    if (ytIframe && ytIframe.contentWindow) {
      try {
        ytIframe.contentWindow.postMessage(JSON.stringify({
          event: 'command',
          func: 'playVideo',
          args: ''
        }), '*');
      } catch (e) {}
    }
  }

  function pauseSong() {
    setMusicState(false);
    if (ytIframe && ytIframe.contentWindow) {
      try {
        ytIframe.contentWindow.postMessage(JSON.stringify({
          event: 'command',
          func: 'pauseVideo',
          args: ''
        }), '*');
      } catch (e) {}
    }
  }

  // ==========================================
  // 6. Event Listeners & Initialization
  // ==========================================
  document.addEventListener('DOMContentLoaded', () => {
    updateScaling();
    initAmbientParticles();

    // Cover Page Click Handlers
    coverScreen.addEventListener('click', openCoverAndEnter);

    if (backToCoverBtn) {
      backToCoverBtn.addEventListener('click', returnToCover);
    }

    if (musicToggleBtn) {
      musicToggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleMusic();
      });
    }

    if (cassetteWrap) {
      cassetteWrap.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleMusic();
      });
    }

    // Checkered hearts scroll-to-top handler (matches #page-0 in Canva)
    const heartLinks = document.querySelectorAll('.scroll-top-trigger');
    heartLinks.forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });

    // Guide Toggle (Photo Numbers 1 to 9)
    const guideToggleBtn = document.getElementById('guide-toggle-btn');
    if (guideToggleBtn) {
      guideToggleBtn.addEventListener('click', () => {
        document.body.classList.toggle('show-photo-numbers');
        const isActive = document.body.classList.contains('show-photo-numbers');
        guideToggleBtn.innerHTML = isActive 
          ? '<span>✖</span><span>Hide Numbers</span>' 
          : '<span>🔢</span><span>Photos Guide</span>';
      });
    }

    // Direct in-browser photo replacement & persistence
    let activeSlotId = null;
    const fileInput = document.getElementById('photo-file-input');
    const photoSlots = document.querySelectorAll('.photo-slot-clickable');

    // Clear stale cached photos to ensure latest assigned photos are visible
    try {
      if (!localStorage.getItem('moments_restored_v3')) {
        localStorage.removeItem('custom_photo_gallery-1');
        localStorage.removeItem('custom_photo_gallery-2');
        localStorage.setItem('moments_restored_v3', 'true');
      }
      if (!localStorage.getItem('photo9_dada_restored_v5')) {
        localStorage.removeItem('custom_photo_9');
        localStorage.setItem('photo9_dada_restored_v5', 'true');
      }
    } catch (e) {}

    // Restore saved photos from localStorage
    for (let i = 1; i <= 9; i++) {
      const saved = localStorage.getItem('custom_photo_' + i);
      if (saved) {
        const img = document.getElementById('img-slot-' + i);
        if (img) img.src = saved;
      }
    }
    // Clear stale cached reveal photos to ensure newly assigned photos show
    try {
      if (!localStorage.getItem('reveal_photos_updated_v3')) {
        localStorage.removeItem('custom_photo_reveal_cover');
        localStorage.removeItem('custom_photo_reveal_inside');
        localStorage.setItem('reveal_photos_updated_v3', 'true');
      }
    } catch (e) {}

    const savedRevealCover = localStorage.getItem('custom_photo_reveal_cover');
    if (savedRevealCover) {
      const l = document.getElementById('reveal-top-left-img');
      const r = document.getElementById('reveal-top-right-img');
      if (l) l.src = savedRevealCover;
      if (r) r.src = savedRevealCover;
    }
    const savedRevealInside = localStorage.getItem('custom_photo_reveal_inside');
    if (savedRevealInside) {
      const ins = document.getElementById('reveal-bottom-img');
      if (ins) ins.src = savedRevealInside;
    }
    ['gallery-1', 'gallery-2', 'spotlight'].forEach(slotId => {
      const savedGallery = localStorage.getItem('custom_photo_' + slotId);
      if (savedGallery) {
        const gImg = document.getElementById('img-slot-' + slotId);
        if (gImg) gImg.src = savedGallery;
      }
    });

    // Split Reveal Card Interaction (Single reliable toggle with debounce)
    let lastSplitToggleTime = 0;
    function toggleSplitCard(e) {
      const now = Date.now();
      if (now - lastSplitToggleTime < 300) return; // Prevent double trigger
      lastSplitToggleTime = now;

      if (e && e.target && e.target.closest('.photo-num-badge')) return;
      const card = document.getElementById('split-reveal-card');
      if (!card) return;
      const isOpen = card.classList.toggle('open');
      if (isOpen) {
        playCardChime();
        const rect = card.getBoundingClientRect();
        if (typeof spawnHeartBurst === 'function') {
          spawnHeartBurst(rect.left + rect.width / 2, rect.top + rect.height / 2);
        }
      }
    }
    window.toggleSplitCard = toggleSplitCard;

    const splitCard = document.getElementById('split-reveal-card');
    if (splitCard) {
      splitCard.addEventListener('click', toggleSplitCard);
    }

    photoSlots.forEach(slot => {
      slot.addEventListener('click', (e) => {
        e.stopPropagation();
        activeSlotId = slot.getAttribute('data-photo-slot');
        if (fileInput) {
          fileInput.value = '';
          fileInput.click();
        }
      });
    });

    if (fileInput) {
      fileInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (file && activeSlotId) {
          const reader = new FileReader();
          reader.onload = (loadEvt) => {
            const dataUrl = loadEvt.target.result;

            if (activeSlotId === 'reveal-cover') {
              const l = document.getElementById('reveal-top-left-img');
              const r = document.getElementById('reveal-top-right-img');
              if (l) l.src = dataUrl;
              if (r) r.src = dataUrl;
              try {
                localStorage.setItem('custom_photo_reveal_cover', dataUrl);
              } catch (err) {}
            } else if (activeSlotId === 'reveal-inside') {
              const ins = document.getElementById('reveal-bottom-img');
              if (ins) ins.src = dataUrl;
              try {
                localStorage.setItem('custom_photo_reveal_inside', dataUrl);
              } catch (err) {}
            } else {
              const img = document.getElementById('img-slot-' + activeSlotId);
              if (img) {
                img.src = dataUrl;
              }
              try {
                localStorage.setItem('custom_photo_' + activeSlotId, dataUrl);
              } catch (err) {
                console.log('Storage note:', err);
              }
            }
          };
          reader.readAsDataURL(file);
        }
      });
    }
  });

})();
