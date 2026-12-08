/* ============================================================
   CHAMELEON V2 FLAGSHIP ENGINE (Furcifer pardalis)
   Pure Vanilla JS + Canvas 2D + SVG + Web Audio + Bilingual i18n
   ============================================================ */
(function () {
  'use strict';

  const isEn = () => Boolean(window.i18n && window.i18n.currentLang === 'en');
  const L = (pl, en) => (isEn() ? en : pl);

  /* -------------------- STATE -------------------- */
  const discovered = new Set(['vision']);
  const MILESTONE_TOTAL = 8;
  let sfxEnabled = true;
  let audioCtx = null;
  let currentMood = 'calm';
  let activeLab = 'vision';
  let activeEra = 0;
  let activeScale = 'nana';
  let activeHotspot = 'eyes';
  let activeLayer = 'morph';
  let activeScenario = 0;
  const solvedScenarios = new Set();
  const labSyncFns = {};

  /* -------------------- WEB AUDIO SYNTHESIS -------------------- */
  function getAudioCtx() {
    if (!sfxEnabled) return null;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      return audioCtx;
    } catch (e) {
      return null;
    }
  }

  function playSfx(type) {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === 'tongue') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.exponentialRampToValueAtTime(760, now + 0.045);
        osc.frequency.exponentialRampToValueAtTime(110, now + 0.11);
        gain.gain.setValueAtTime(0.22, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        osc.start(now);
        osc.stop(now + 0.12);
      } else if (type === 'catch') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.08);
        gain.gain.setValueAtTime(0.16, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        osc.start(now);
        osc.stop(now + 0.12);
      } else if (type === 'uv') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(380, now);
        osc.frequency.exponentialRampToValueAtTime(980, now + 0.18);
        gain.gain.setValueAtTime(0.14, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.start(now);
        osc.stop(now + 0.22);
      } else if (type === 'warn') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(240, now);
        osc.frequency.setValueAtTime(185, now + 0.09);
        gain.gain.setValueAtTime(0.11, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.start(now);
        osc.stop(now + 0.2);
      } else if (type === 'fail') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(210, now);
        osc.frequency.exponentialRampToValueAtTime(85, now + 0.22);
        gain.gain.setValueAtTime(0.14, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        osc.start(now);
        osc.stop(now + 0.24);
      } else if (type === 'success') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.setValueAtTime(660, now + 0.08);
        osc.frequency.setValueAtTime(880, now + 0.16);
        gain.gain.setValueAtTime(0.16, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
        osc.start(now);
        osc.stop(now + 0.32);
      } else {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(620, now);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
        osc.start(now);
        osc.stop(now + 0.05);
      }
    } catch (e) {}
  }

  function playToneHz(hz) {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(hz, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.56);
    } catch (e) {}
  }

  /* -------------------- PROGRESS TELEMETRY -------------------- */
  function markDiscovered(key) {
    if (!discovered.has(key)) {
      discovered.add(key);
      updateProgressUI();
    }
  }

  function updateProgressUI() {
    const count = Math.min(MILESTONE_TOTAL, discovered.size);
    const pct = Math.round((count / MILESTONE_TOTAL) * 100);
    const textEl = document.getElementById('v2ProgressText');
    const fillEl = document.getElementById('v2ProgressFill');
    if (textEl) textEl.textContent = L(`Odkryto: ${count} / ${MILESTONE_TOTAL}`, `Discovered: ${count} / ${MILESTONE_TOTAL}`);
    if (fillEl) fillEl.style.width = `${pct}%`;

    const sfxBtn = document.getElementById('v2SfxToggleBtn');
    if (sfxBtn) {
      sfxBtn.classList.toggle('muted', !sfxEnabled);
      sfxBtn.setAttribute('aria-pressed', sfxEnabled ? 'true' : 'false');
      sfxBtn.textContent = sfxEnabled
        ? L('🔊 SFX: WŁ', '🔊 SFX: ON')
        : L('🔇 SFX: WYŁ', '🔇 SFX: OFF');
    }
  }

  function initTelemetryControls() {
    const sfxBtn = document.getElementById('v2SfxToggleBtn');
    sfxBtn?.addEventListener('click', () => {
      sfxEnabled = !sfxEnabled;
      updateProgressUI();
      if (sfxEnabled) playSfx('click');
    });
    updateProgressUI();
  }

  /* -------------------- CANVAS DPI & VISIBILITY HELPER -------------------- */
  function setupHiDpiCanvas(canvas, logicalW, logicalH) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(logicalW * dpr);
    canvas.height = Math.round(logicalH * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return ctx;
  }

  /* -------------------- HERO: MOODS & INTERACTIVE SVG -------------------- */
  const MOOD_INFO = {
    calm: {
      plStatus: 'Spokój w koronie drzew',
      enStatus: 'Calm in the treetop canopy',
      plCrystal: '154 nm (Zieleń)',
      enCrystal: '154 nm (Green)'
    },
    thermo: {
      plStatus: 'Chłód poranka — pochłanianie ciepła',
      enStatus: 'Morning chill — heat absorption',
      plCrystal: '138 nm + Melanina',
      enCrystal: '138 nm + Melanin'
    },
    rival: {
      plStatus: 'Alarm terytorialny — ekspansja S-irydoforów!',
      enStatus: 'Territorial alarm — S-iridophore expansion!',
      plCrystal: '198 nm (Czerwień / Złoto)',
      enCrystal: '198 nm (Red / Gold)'
    },
    courtship: {
      plStatus: 'Pokaz godowy i sygnał UV-A',
      enStatus: 'Courtship display & UV-A glow',
      plCrystal: '142 nm (Turkus & Ultrafiolet)',
      enCrystal: '142 nm (Cyan & UV)'
    },
    sleep: {
      plStatus: 'Nocny sen — mięśnie chromatoforów rozluźnione',
      enStatus: 'Night sleep — relaxed chromatophore muscles',
      plCrystal: 'Spoczynek (Pastel)',
      enCrystal: 'Resting (Pastel)'
    }
  };

  function updateMoodUI() {
    const info = MOOD_INFO[currentMood] || MOOD_INFO.calm;
    document.body.setAttribute('data-mood', currentMood);
    const statusEl = document.getElementById('v2MoodStatusText');
    const crystalEl = document.getElementById('v2HeroCrystalLabel');
    if (statusEl) statusEl.textContent = L(info.plStatus, info.enStatus);
    if (crystalEl) crystalEl.textContent = L(info.plCrystal, info.enCrystal);
  }

  function initHeroChameleon() {
    const moodBtns = document.querySelectorAll('[data-v2-mood]');
    moodBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        moodBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        currentMood = btn.dataset.v2Mood;
        updateMoodUI();
        playSfx('click');
      });
    });

    const svg = document.getElementById('v2HeroChameleonSvg');
    const pupil = document.getElementById('v2ChameleonPupil');
    const eyePivot = document.getElementById('v2ChameleonEyePivot');
    const flyGroup = document.getElementById('v2HeroFlyGroup');
    const tongueLine = document.getElementById('v2HeroTonguePath');
    const tongueTip = document.getElementById('v2HeroTongueTip');
    const burst = document.getElementById('v2HeroImpactBurst');
    const telemetry = document.getElementById('v2HeroTelemetry');
    const strikeBtn = document.getElementById('v2HeroStrikeBtn');
    const stageWrap = document.getElementById('v2HeroSvgWrap');

    let flyAngle = 0;
    let flyX = 466;
    let flyY = 122;
    let pointerActive = false;
    let pointerSvgX = 466;
    let pointerSvgY = 122;
    let flyVisible = true;
    let strikeBusy = false;
    let lastHeroStrikeMs = null;

    function updateHeroTelemetryLang() {
      if (!telemetry) return;
      if (lastHeroStrikeMs !== null) {
        telemetry.textContent = L(
          `🎯 Trafienie! Czas lotu: ${lastHeroStrikeMs} ms • Szczytowe G: 41 G • Śluz 400× gęstszy od wody`,
          `🎯 Direct hit! Flight time: ${lastHeroStrikeMs} ms • Peak accel: 41 G • Mucus 400× thicker than water`
        );
      } else {
        telemetry.textContent = L(
          'Gotowość katapulty: Kliknij krążącą muchę lub naciśnij przycisk!',
          'Catapult ready: Click the hovering fly or press the button!'
        );
      }
    }
    labSyncFns.heroTelemetry = updateHeroTelemetryLang;

    function updateEyeAim(targetX, targetY) {
      if (!eyePivot || !pupil) return;
      const dx = targetX - 382;
      const dy = targetY - 132;
      const dist = Math.hypot(dx, dy) || 1;
      const maxOffset = 6.5;
      const ox = (dx / dist) * Math.min(maxOffset, dist * 0.08);
      const oy = (dy / dist) * Math.min(maxOffset, dist * 0.08);
      eyePivot.setAttribute('transform', `translate(${ox.toFixed(1)}, ${oy.toFixed(1)})`);
    }

    if (stageWrap && svg) {
      stageWrap.addEventListener('pointermove', (e) => {
        const rect = svg.getBoundingClientRect();
        if (!rect.width) return;
        pointerSvgX = ((e.clientX - rect.left) / rect.width) * 520;
        pointerSvgY = ((e.clientY - rect.top) / rect.height) * 370;
        pointerActive = true;
        updateEyeAim(pointerSvgX, pointerSvgY);
      });
      stageWrap.addEventListener('pointerleave', () => {
        pointerActive = false;
      });
    }

    function triggerHeroStrike() {
      if (strikeBusy || !tongueLine || !tongueTip) return;
      strikeBusy = true;
      const tx = flyVisible ? flyX : 466;
      const ty = flyVisible ? flyY : 122;
      updateEyeAim(tx, ty);
      playSfx('tongue');

      const startTime = performance.now();
      const duration = 260;

      function step(now) {
        const p = Math.min(1, (now - startTime) / duration);
        let ext;
        if (p < 0.28) {
          ext = p / 0.28;
        } else if (p < 0.45) {
          ext = 1;
          if (flyVisible) {
            flyVisible = false;
            if (flyGroup) flyGroup.style.opacity = '0';
            if (burst) {
              burst.setAttribute('cx', tx.toFixed(1));
              burst.setAttribute('cy', ty.toFixed(1));
              burst.setAttribute('opacity', '0.95');
            }
            playSfx('catch');
          }
        } else {
          ext = Math.max(0, 1 - (p - 0.45) / 0.55);
          if (burst) burst.setAttribute('opacity', Math.max(0, 1 - (p - 0.45) * 3).toFixed(2));
        }

        const cx = 422 + (tx - 422) * ext;
        const cy = 154 + (ty - 154) * ext;
        tongueLine.setAttribute('x2', cx.toFixed(1));
        tongueLine.setAttribute('y2', cy.toFixed(1));
        tongueLine.setAttribute('opacity', ext > 0.02 ? '1' : '0');
        tongueTip.setAttribute('cx', cx.toFixed(1));
        tongueTip.setAttribute('cy', cy.toFixed(1));
        tongueTip.setAttribute('opacity', ext > 0.02 ? '1' : '0');

        if (p < 1) {
          requestAnimationFrame(step);
        } else {
          tongueLine.setAttribute('opacity', '0');
          tongueTip.setAttribute('opacity', '0');
          if (burst) burst.setAttribute('opacity', '0');
          if (telemetry) {
            lastHeroStrikeMs = (18 + Math.random() * 8).toFixed(0);
            updateHeroTelemetryLang();
          }
          setTimeout(() => {
            flyVisible = true;
            if (flyGroup) flyGroup.style.opacity = '1';
            strikeBusy = false;
          }, 600);
        }
      }
      requestAnimationFrame(step);
    }

    flyGroup?.addEventListener('click', (e) => {
      e.stopPropagation();
      triggerHeroStrike();
    });
    flyGroup?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        triggerHeroStrike();
      }
    });
    strikeBtn?.addEventListener('click', triggerHeroStrike);

    function animateFly() {
      flyAngle += 0.032;
      flyX = 462 + Math.cos(flyAngle) * 20;
      flyY = 122 + Math.sin(flyAngle * 1.4) * 16;
      if (flyGroup && flyVisible) {
        flyGroup.setAttribute('transform', `translate(${flyX.toFixed(1)}, ${flyY.toFixed(1)})`);
      }
      if (!pointerActive) {
        updateEyeAim(flyX, flyY);
      }
      requestAnimationFrame(animateFly);
    }
    requestAnimationFrame(animateFly);
    updateMoodUI();
  }

  /* -------------------- SECTION 1: EVOLUTION & SCALE -------------------- */
  const ERAS = [
    {
      icon: '🪨',
      plPeriod: 'Środkowa kreda • ~99 mln lat temu',
      enPeriod: 'Mid-Cretaceous • ~99 million years ago',
      plTitle: 'Skamieniałość w bursztynie: katapulta przed chwytnością',
      enTitle: 'Burmese amber fossil: ballistic tongue before pincer feet',
      plBody: 'W 2016 roku w birmańskim bursztynie opisano osobnika sprzed 99 milionów lat. Zwierzę posiadało już zaawansowaną kość gnykową zdolną do wyrzutu języka na krótkim dystansie, lecz jego stopy nie były jeszcze w pełni przekształcone w zrośnięte kleszcze nadrzewne — co dowodzi, że broń balistyczna poprzedziła specjalizację wspinaczkową.',
      enBody: 'In 2016, a 99-million-year-old fossil preserved in Myanmar amber revealed a creature that already had an elongated hyoid apparatus capable of short-range ballistic tongue projection—yet its toes had not fused into full pincer feet. The elastic weapon evolved before specialized branch-gripping.',
      plFact: 'Odkrycie paleobiologiczne: Elastyczny wyrzut języka dał przodkom kameleonów ogromną przewagę drapieżną już w erze dinozaurów.',
      enFact: 'Paleobiological insight: Elastic tongue projection gave ancestral chameleons a stealth ambush advantage during the age of dinosaurs.'
    },
    {
      icon: '🏝️',
      plPeriod: 'Kenozoik / Paleocen • ~65 mln lat temu',
      enPeriod: 'Cenozoic / Paleocene • ~65 million years ago',
      plTitle: 'Wielka radiacja ewolucyjna na Madagaskarze',
      enTitle: 'Explosive evolutionary radiation on Madagascar',
      plBody: 'Choć współcześnie znamy ponad 220 gatunków kameleonów, ponad 40% z nich zamieszkuje wyłącznie Madagaskar. Izolacja wyspy sprawiła, że rozwinęły się tam zarówno mikroskopijne naziemne gatunki ściółkowe (Brookesia), jak i ogromne nadrzewne drapieżniki o jaskrawych kaskach.',
      enBody: 'Of more than 220 recognized chameleon species today, over 40% are endemic to Madagascar. Millions of years of island isolation produced breathtaking diversity—from leaf-litter micro-chameleons (Brookesia) to giant canopy dwellers.',
      plFact: 'Centrum różnorodności: Na samym Madagaskarze żyje blisko 100 unikalnych gatunków niespotykanych nigdzie indziej na Ziemi.',
      enFact: 'Biodiversity hotspot: Nearly 100 unique chameleon species are found strictly on Madagascar and neighboring islands.'
    },
    {
      icon: '🌊',
      plPeriod: 'Eocen–Miocen • ~45 mln lat temu',
      enPeriod: 'Eocene–Miocene • ~45 million years ago',
      plTitle: 'Oceaniczny rafting: podróż na pływających wyspach roślinnych',
      enTitle: 'Oceanic rafting: crossing seas on floating vegetation mats',
      plBody: 'Badania genetyczne wskazują, że po silnych cyklonach z Madagaskaru odrywały się całe maty splecionych drzew i korzeni. Niesione prądami morskimi kameleony przetrwały przeprawy przez Kanał Mozambicki do Afryki, a stamtąd skolonizowały Bliski Wschód, Indie oraz południową Europę.',
      enBody: 'Molecular phylogenetics shows chameleons dispersed from Madagascar across the Mozambique Channel on uprooted floating vegetation mats torn loose by cyclones—eventually reaching mainland Africa, the Middle East, India, and southern Europe.',
      plFact: 'Ekspedycja bez powrotu: Dziś kameleony żyją nawet w południowej Hiszpanii, Portugalii, na Krecie i Cyprze.',
      enFact: 'Intercontinental reach: Wild chameleons still inhabit southern Spain, Portugal, Crete, and Cyprus today.'
    },
    {
      icon: '📏',
      plPeriod: 'Współczesne spektrum ewolucji',
      enPeriod: 'Modern evolutionary extremes',
      plTitle: 'Od 22 milimetrów na opuszce palca po blisko 70-centymetrowego giganta',
      enTitle: 'From 22 mm on a fingertip to a ~68 cm forest giant',
      plBody: 'Żadna inna rodzina jaszczurek nie łączy tak spójnego planu budowy z aż 30-krotną różnicą długości. Miniaturowy Brookesia nana poluje na skoczogonki w ściółce, a Calumma parsonii może ważyć ponad pół kilograma i chwytać drobne ptaki.',
      enBody: 'Few lizard families share such a conserved body plan across a 30-fold range in length: tiny Brookesia nana hunts springtails in damp leaf litter, while Parson’s chameleon (Calumma parsonii) stretches up to 68 cm.',
      plFact: 'Paradoks skalowania: Im mniejszy gatunek, tym większe przeciążenie G generuje jego język — miniatury biją rekord 260 G!',
      enFact: 'Physics scaling law: Smaller species generate higher peak acceleration—tiny species exceed 260 Gs!'
    },
    {
      icon: '🔬',
      plPeriod: 'XXI wiek • Konwencja CITES & Nanoinżynieria',
      enPeriod: '21st Century • CITES Protection & Bio-inspired Tech',
      plTitle: 'Ochrona siedlisk i inspiracja dla ekranów fotonicznych',
      enTitle: 'Habitat conservation and photonic display engineering',
      plBody: 'Wycinka lasów Madagaskaru i nielegalny handel zagroziły dziesiątkom gatunków, dlatego większość kameleonów chroni konwencja CITES. Jednocześnie fizycy wykorzystują mechanizm przestrajanych kryształów guaniny do projektowania elastycznych wyświetlaczy i sensorów bez barwników.',
      enBody: 'Deforestation and illegal wildlife trade put many species under CITES protection. Meanwhile, materials scientists study their tunable guanine lattices to build zero-dye photonic displays and strain sensors.',
      plFact: 'Ciekawostka bio-tech: Roboty z miękkich polimerów wzorowane na języku kameleona łapią delikatne obiekty w ułamku sekundy.',
      enFact: 'Bio-inspired robotics: Soft-polymer actuators modeled after chameleon tongue sheaths gently grasp fragile objects in milliseconds.'
    }
  ];

  const SCALES = {
    nana: { cm: 2.2, label: 'Brookesia nana', pl: 'Brookesia nana (2.2 cm): Najmniejszy gad świata — mieści się na opuszce palca!', en: 'Brookesia nana (2.2 cm / 0.9 in): One of the smallest reptiles on Earth—fits on a fingertip!' },
    common: { cm: 30, label: 'Chamaeleo chamaeleon', pl: 'Kameleon pospolity (30 cm): Spotykany na wolności również w południowej Europie (Hiszpania, Grecja).', en: 'Mediterranean chameleon (30 cm / 12 in): Found wild across southern Europe and North Africa.' },
    panther: { cm: 48, label: 'Furcifer pardalis', pl: 'Kameleon lamparci (48 cm): Bohater tej strony — znany z barw zróżnicowanych zależnie od regionu Madagaskaru.', en: 'Panther chameleon (48 cm / 19 in): Featured on this page—famed for vibrant regional color locales.' },
    parsonii: { cm: 68, label: 'Calumma parsonii', pl: 'Kameleon Parsona (68 cm): Gigant koron drzew Madagaskaru żyjący nawet powyżej 10–12 lat.', en: 'Parson’s chameleon (68 cm / 27 in): A canopy giant of Madagascar with lifespans exceeding 10–12 years.' }
  };

  function renderEvolutionUI() {
    const era = ERAS[activeEra] || ERAS[0];
    document.getElementById('v2EraShowcaseIcon').textContent = era.icon;
    document.getElementById('v2EraShowcasePeriod').textContent = L(era.plPeriod, era.enPeriod);
    document.getElementById('v2EraShowcaseTitle').textContent = L(era.plTitle, era.enTitle);
    document.getElementById('v2EraShowcaseBody').textContent = L(era.plBody, era.enBody);
    document.getElementById('v2EraShowcaseFact').textContent = L(era.plFact, era.enFact);

    const visualRow = document.getElementById('v2ScaleVisualRow');
    const readout = document.getElementById('v2ScaleReadout');
    const spec = SCALES[activeScale] || SCALES.nana;
    if (visualRow) {
      const refCm = 18; // human hand reference
      const scaleFactor = 1.45; // px per cm capped neatly
      const humanPx = Math.round(refCm * scaleFactor);
      const chamPx = Math.max(14, Math.round(spec.cm * scaleFactor));
      const chamW = Math.max(24, Math.round(chamPx * 1.45));
      visualRow.innerHTML = `
        <div class="v2-scale-bar-col">
          <svg width="46" height="${humanPx + 18}" viewBox="0 0 60 64" aria-hidden="true">
            <path d="M18,60 L18,36 L11,26 Q9,23 12,21 Q15,20 18,26 L21,12 Q22,8 26,9 Q28,10 27,23 L30,7 Q32,3 35,4 Q38,5 36,23 L40,9 Q42,6 45,8 Q47,10 43,25 L48,18 Q51,16 53,19 Q54,22 46,35 L43,60 Z"
                  fill="rgba(148,163,184,0.34)" stroke="rgba(226,232,240,0.55)" stroke-width="2" stroke-linejoin="round"/>
          </svg>
          <span style="font-family:var(--font-mono);font-size:0.7rem;color:#94A3B8;">${L('Dłoń (18 cm)', 'Hand (18 cm)')}</span>
        </div>
        <div class="v2-scale-bar-col">
          <svg width="${Math.min(130, chamW)}" height="${Math.min(106, chamPx + 12)}" viewBox="0 0 120 84" aria-hidden="true" style="filter:drop-shadow(0 0 12px var(--v2-glow));transition:all 0.45s cubic-bezier(0.34,1.56,0.64,1);">
            <path d="M28,50 C14,52 8,62 12,72 C16,81 28,80 30,72 C31,66 25,63 21,66" fill="none" stroke="var(--v2-skin-secondary)" stroke-width="7" stroke-linecap="round"/>
            <path d="M26,50 C28,28 52,18 76,22 C88,24 96,34 98,44 C94,56 76,60 54,59 C38,58 30,55 26,50 Z" fill="var(--v2-skin-primary)"/>
            <path d="M88,30 C92,16 102,12 108,17 C113,24 117,30 118,36 C117,44 108,49 96,49 Z" fill="var(--v2-skin-primary)"/>
            <path d="M84,52 L82,66 L87,69 M42,54 L38,67 L44,69" fill="none" stroke="var(--v2-skin-crest)" stroke-width="5" stroke-linecap="round"/>
            <circle cx="105" cy="31" r="5" fill="var(--v2-skin-secondary)"/><circle cx="105" cy="31" r="2.2" fill="#F59E0B"/>
          </svg>
          <span style="font-family:var(--font-mono);font-size:0.7rem;color:var(--v2-accent-text);">${spec.label.split(' ')[0]} • ${spec.cm} cm</span>
        </div>
      `;
    }
    if (readout) readout.textContent = L(spec.pl, spec.en);
  }

  function initEvolutionSection() {
    document.querySelectorAll('[data-v2-era]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-v2-era]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        activeEra = Number(btn.dataset.v2Era);
        renderEvolutionUI();
        playSfx('click');
      });
    });

    document.querySelectorAll('[data-v2-scale]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-v2-scale]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        activeScale = btn.dataset.v2Scale;
        renderEvolutionUI();
        playSfx('click');
      });
    });

    renderEvolutionUI();
  }

  /* -------------------- CANVAS 2D PROCEDURAL ART HELPERS -------------------- */
  function drawBranchWithLeaves(ctx, x1, y1, cx, cy, x2, y2, opts = {}) {
    const thickness = opts.thickness || 18;
    const leafAlpha = opts.leafAlpha ?? 0.72;
    ctx.save();
    // Woody branch shadow & bark
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#2B1B12';
    ctx.lineWidth = thickness + 3;
    ctx.beginPath();
    ctx.moveTo(x1, y1 + 2);
    ctx.quadraticCurveTo(cx, cy + 2, x2, y2 + 2);
    ctx.stroke();

    ctx.strokeStyle = opts.barkColor || '#5C4033';
    ctx.lineWidth = thickness;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(cx, cy, x2, y2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x1 + 8, y1 - thickness * 0.28);
    ctx.quadraticCurveTo(cx, cy - thickness * 0.28, x2 - 8, y2 - thickness * 0.28);
    ctx.stroke();

    // Decorative tropical leaves along branch
    const leaves = opts.leaves || [
      { t: 0.16, ang: -0.65, len: 30 },
      { t: 0.78, ang: 0.55, len: 34 },
      { t: 0.9, ang: -0.45, len: 28 }
    ];
    leaves.forEach((lf) => {
      const u = 1 - lf.t;
      const lx = u * u * x1 + 2 * u * lf.t * cx + lf.t * lf.t * x2;
      const ly = u * u * y1 + 2 * u * lf.t * cy + lf.t * lf.t * y2;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(lf.ang);
      ctx.fillStyle = `rgba(16, 185, 129, ${leafAlpha * 0.45})`;
      ctx.strokeStyle = `rgba(110, 231, 183, ${leafAlpha * 0.65})`;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(lf.len * 0.5, -lf.len * 0.36, lf.len, 0);
      ctx.quadraticCurveTo(lf.len * 0.5, lf.len * 0.36, 0, 0);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });
    ctx.restore();
  }

  function drawDetailedChameleon(ctx, x, y, scale, opts = {}) {
    const primary = opts.primary || '#10B981';
    const secondary = opts.secondary || '#065F46';
    const stripe = opts.stripe || 'rgba(56, 189, 248, 0.65)';
    const crest = opts.crest || '#A3E635';
    const eyeAngle = opts.eyeAngle ?? 0;
    const jawOpen = opts.jawOpen ?? 0;
    const walkPhase = opts.walkPhase ?? 0;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Far limbs (depth)
    ctx.strokeStyle = secondary;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 9;
    ctx.globalAlpha = 0.72;
    ctx.beginPath();
    ctx.moveTo(-28, 12);
    ctx.lineTo(-22 + Math.sin(walkPhase) * 6, 36);
    ctx.lineTo(-28 + Math.sin(walkPhase) * 6, 48);
    ctx.moveTo(28, 8);
    ctx.lineTo(35 - Math.sin(walkPhase) * 6, 33);
    ctx.lineTo(29 - Math.sin(walkPhase) * 6, 46);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Tapering coiled prehensile tail
    ctx.strokeStyle = secondary;
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(-54, 4);
    ctx.bezierCurveTo(-88, 12, -104, 38, -94, 58);
    ctx.bezierCurveTo(-84, 78, -56, 74, -52, 56);
    ctx.bezierCurveTo(-48, 42, -64, 34, -72, 43);
    ctx.stroke();

    ctx.strokeStyle = primary;
    ctx.lineWidth = 8.5;
    ctx.beginPath();
    ctx.moveTo(-54, 4);
    ctx.bezierCurveTo(-88, 12, -104, 38, -94, 58);
    ctx.bezierCurveTo(-84, 78, -56, 74, -52, 56);
    ctx.stroke();

    // Main arched body + clipped stripes
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-58, 6);
    ctx.bezierCurveTo(-56, -34, -18, -54, 24, -48);
    ctx.bezierCurveTo(48, -44, 66, -28, 70, -8);
    ctx.bezierCurveTo(64, 18, 32, 28, -8, 26);
    ctx.bezierCurveTo(-36, 24, -52, 18, -58, 6);
    ctx.closePath();
    ctx.fillStyle = primary;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.clip();

    // Panther bands
    ctx.fillStyle = stripe;
    [-36, -12, 14, 38].forEach((bx) => {
      ctx.beginPath();
      ctx.moveTo(bx - 6, -56);
      ctx.quadraticCurveTo(bx + 6, -12, bx - 4, 32);
      ctx.lineTo(bx + 9, 32);
      ctx.quadraticCurveTo(bx + 18, -12, bx + 6, -56);
      ctx.closePath();
      ctx.fill();
    });
    // White lateral accent line
    ctx.strokeStyle = 'rgba(248,250,252,0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-54, -4);
    ctx.quadraticCurveTo(6, -16, 66, -4);
    ctx.stroke();
    ctx.restore();

    // Serrated dorsal crest spikes
    ctx.fillStyle = crest;
    ctx.beginPath();
    const crestPts = [[-48,-18],[-42,-28],[-34,-24],[-26,-37],[-18,-32],[-8,-45],[2,-39],[14,-49],[25,-43],[37,-48],[48,-39],[58,-34]];
    ctx.moveTo(crestPts[0][0], crestPts[0][1] + 5);
    crestPts.forEach(([px, py]) => ctx.lineTo(px, py));
    ctx.lineTo(54, -22);
    ctx.closePath();
    ctx.fill();

    // Near limbs with opposing zygodactyl pincer toes
    const drawLeg = (sx, sy, ex, ey, swing) => {
      ctx.strokeStyle = secondary;
      ctx.lineWidth = 11;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo((sx + ex) * 0.5 + swing, (sy + ey) * 0.5, ex, ey);
      ctx.stroke();

      ctx.strokeStyle = primary;
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo((sx + ex) * 0.5 + swing, (sy + ey) * 0.5, ex, ey);
      ctx.stroke();

      ctx.strokeStyle = crest;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(ex - 9, ey + 3);
      ctx.quadraticCurveTo(ex, ey - 5, ex + 9, ey + 3);
      ctx.stroke();
    };
    drawLeg(-36, 12, -38 - Math.sin(walkPhase) * 6, 48, -10);
    drawLeg(36, 8, 36 + Math.sin(walkPhase) * 6, 46, 10);

    // Sculpted Head & Casque
    ctx.fillStyle = primary;
    ctx.beginPath();
    ctx.moveTo(54, -26);
    ctx.bezierCurveTo(62, -52, 82, -62, 95, -52);
    ctx.bezierCurveTo(106, -34, 122, -20, 126, -8);
    ctx.bezierCurveTo(124, 4, 108, 12, 84, 12);
    ctx.bezierCurveTo(66, 12, 56, 2, 54, -26);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Casque crest
    ctx.fillStyle = crest;
    ctx.beginPath();
    ctx.moveTo(76, -50);
    ctx.quadraticCurveTo(88, -62, 96, -50);
    ctx.lineTo(109, -30);
    ctx.lineTo(86, -34);
    ctx.closePath();
    ctx.fill();

    // Jaw line / opening mouth
    if (jawOpen > 0.05) {
      ctx.fillStyle = '#881337';
      ctx.beginPath();
      ctx.moveTo(92, -3);
      ctx.lineTo(125, -8);
      ctx.lineTo(118, 6 + jawOpen * 10);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(86, 2);
      ctx.quadraticCurveTo(108, 0, 124, -8);
      ctx.stroke();
    }

    // Conical Turret Eye
    const ex = 88, ey = -22;
    ctx.fillStyle = secondary;
    ctx.beginPath();
    ctx.arc(ex, ey, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = primary;
    ctx.beginPath();
    ctx.arc(ex, ey, 9.5, 0, Math.PI * 2);
    ctx.fill();

    const px = ex + Math.cos(eyeAngle) * 3.2;
    const py = ey + Math.sin(eyeAngle) * 3.2;
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.arc(px, py, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#05080D';
    ctx.beginPath();
    ctx.arc(px, py, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(px - 1, py - 1, 1, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawInsectSprite(ctx, type, x, y, t, uvActive) {
    ctx.save();
    ctx.translate(x, y);
    const flap = Math.sin(t * 28) * 0.35;

    if (type === 'uv_moth') {
      if (!uvActive) {
        ctx.strokeStyle = 'rgba(192, 132, 252, 0.36)';
        ctx.setLineDash([3, 3]);
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(0, 0, 18, 12, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
        return;
      }
      ctx.fillStyle = 'rgba(34, 211, 238, 0.2)';
      ctx.beginPath();
      ctx.arc(0, 0, 28, 0, Math.PI * 2);
      ctx.fill();
      // Glowing moth wings
      ctx.fillStyle = '#C084FC';
      ctx.strokeStyle = '#22D3EE';
      ctx.lineWidth = 1.8;
      [-1, 1].forEach((dir) => {
        ctx.save();
        ctx.scale(dir, 1);
        ctx.rotate(flap * 0.35);
        ctx.beginPath();
        ctx.moveTo(2, -4);
        ctx.bezierCurveTo(22, -20, 26, 4, 4, 8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#22D3EE';
        ctx.beginPath();
        ctx.arc(13, -5, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
      ctx.fillStyle = '#F8FAFC';
      ctx.beginPath();
      ctx.ellipse(0, 1, 3.5, 10, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === 'wasp') {
      ctx.strokeStyle = 'rgba(244, 63, 94, 0.65)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.stroke();
      // Translucent wings
      ctx.fillStyle = 'rgba(226, 232, 240, 0.72)';
      ctx.beginPath();
      ctx.ellipse(-5, -9, 9, 4, -0.4 + flap, 0, Math.PI * 2);
      ctx.ellipse(5, -9, 9, 4, 0.4 - flap, 0, Math.PI * 2);
      ctx.fill();
      // Striped abdomen
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.ellipse(0, 2, 12, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(-7, -3, 3.5, 10);
      ctx.fillRect(0, -3.5, 3.5, 11);
      ctx.fillRect(7, -2, 3, 8);
    } else if (type === 'cricket') {
      // Antennae & jumping legs
      ctx.strokeStyle = '#A3E635';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-4, 0);
      ctx.lineTo(-14, -10);
      ctx.lineTo(-18, 6);
      ctx.moveTo(9, -3);
      ctx.quadraticCurveTo(18, -14, 24, -10);
      ctx.stroke();
      ctx.fillStyle = '#65A30D';
      ctx.beginPath();
      ctx.ellipse(0, 1, 13, 5.5, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#14532D';
      ctx.beginPath();
      ctx.arc(10, -1, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === 'scarab') {
      ctx.fillStyle = 'rgba(251, 191, 36, 0.22)';
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#F59E0B';
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, 1, 11, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FEF9C3';
      ctx.beginPath();
      ctx.ellipse(-3, -2, 4, 2, -0.4, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Detailed fly / nectar bug
      ctx.fillStyle = uvActive ? 'rgba(34, 211, 238, 0.85)' : 'rgba(226, 232, 240, 0.82)';
      ctx.beginPath();
      ctx.ellipse(-6, -8, 10, 4.5, -0.45 + flap, 0, Math.PI * 2);
      ctx.ellipse(6, -8, 10, 4.5, 0.45 - flap, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = uvActive ? '#22D3EE' : '#334155';
      ctx.strokeStyle = '#FBBF24';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(-2, 2, 8, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.arc(7, 1, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawHawkSilhouette(ctx, x, y, scale, t, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    const wingY = Math.sin(t * 4.5) * 6;
    ctx.fillStyle = color || '#F59E0B';
    // Fanned tail
    ctx.beginPath();
    ctx.moveTo(-4, 6);
    ctx.lineTo(-14, 24);
    ctx.lineTo(14, 24);
    ctx.lineTo(4, 6);
    ctx.closePath();
    ctx.fill();
    // Sweeping wings with primary tips
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.bezierCurveTo(-18, -22 + wingY, -44, -14 + wingY, -56, -2 + wingY);
    ctx.lineTo(-42, 6 + wingY * 0.5);
    ctx.lineTo(-12, 4);
    ctx.lineTo(12, 4);
    ctx.lineTo(42, 6 + wingY * 0.5);
    ctx.lineTo(56, -2 + wingY);
    ctx.bezierCurveTo(44, -14 + wingY, 18, -22 + wingY, 0, -10);
    ctx.closePath();
    ctx.fill();
    // Hooked head
    ctx.beginPath();
    ctx.arc(0, -12, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /* -------------------- SECTION 2: 4 SENSORY BIO-LABS -------------------- */
  // Lab 1: Optics 360° & UV-A
  let visionState = {
    mode: 'dual',
    spectrum: 'chameleon',
    leftAngle: -125,
    rightAngle: 42,
    t: 0,
    lockedTargetIdx: 0
  };
  let labRenderFns = {};

  function initVisionLab() {
    const canvas = document.getElementById('v2VisionCanvas');
    if (!canvas) return;
    const W = 760, H = 430;
    const ctx = setupHiDpiCanvas(canvas, W, H);
    const leftSlider = document.getElementById('v2LeftEyeSlider');
    const rightSlider = document.getElementById('v2RightEyeSlider');
    const leftVal = document.getElementById('v2LeftEyeVal');
    const rightVal = document.getElementById('v2RightEyeVal');
    const distMetric = document.getElementById('v2VisionDistMetric');
    const fovMetric = document.getElementById('v2VisionFovMetric');
    const statusBox = document.getElementById('v2VisionStatusBox');

    function syncReadouts() {
      if (leftVal) leftVal.textContent = `${visionState.leftAngle > 0 ? '+' : ''}${visionState.leftAngle}°`;
      if (rightVal) rightVal.textContent = `${visionState.rightAngle > 0 ? '+' : ''}${visionState.rightAngle}°`;
      if (visionState.mode === 'lock') {
        if (distMetric) distMetric.textContent = L('18.4 cm (+15% zoom)', '18.4 cm (+15% zoom)');
        if (fovMetric) fovMetric.textContent = L('Dwuoczne 3D (60°)', 'Binocular 3D (60°)');
        if (statusBox) {
          statusBox.textContent = L(
            'Tryb Lock-On: Oboje oczu skierowanych dokładnie na jedną ofiarę! Ujemna soczewka szybko ogniskuje obraz (+15% powiększenia), wyznaczając precyzyjną odległość strzału językiem.',
            'Lock-On Mode: Both turret eyes converge forward onto a single prey target! Negative lenses sharpen focus (+15% telephoto) to triangulate exact tongue-strike distance.'
          );
        }
      } else {
        if (distMetric) distMetric.textContent = L('Niezależna (2 kanały)', 'Independent (2 channels)');
        if (fovMetric) fovMetric.textContent = '352° / 360°';
        if (statusBox) {
          statusBox.textContent = L(
            'Tryb skanowania 360°: Lewe oko pilnuje tyłów przed wężem lub jastrzębiem, podczas gdy prawe osobno wypatruje owada w liściach. Przeciągnij suwaki lub przełącz widmo UV!',
            '360° Independent Scan: Left eye watches behind for hawks or tree snakes while right eye independently searches leaves for insects. Drag sliders or toggle UV-A spectrum!'
          );
        }
      }
    }

    document.querySelectorAll('[data-v2-eye-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-v2-eye-mode]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        visionState.mode = btn.dataset.v2EyeMode;
        if (visionState.mode === 'lock') {
          visionState.leftAngle = 0;
          visionState.rightAngle = 0;
          if (leftSlider) leftSlider.value = '0';
          if (rightSlider) rightSlider.value = '0';
        } else {
          visionState.leftAngle = -125;
          visionState.rightAngle = 42;
          if (leftSlider) leftSlider.value = '-125';
          if (rightSlider) rightSlider.value = '42';
        }
        syncReadouts();
        playSfx('click');
      });
    });

    document.querySelectorAll('[data-v2-spectrum]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-v2-spectrum]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        visionState.spectrum = btn.dataset.v2Spectrum;
        playSfx(visionState.spectrum === 'uv' ? 'uv' : 'click');
      });
    });

    leftSlider?.addEventListener('input', () => {
      visionState.leftAngle = Number(leftSlider.value);
      if (visionState.mode === 'lock') {
        visionState.rightAngle = visionState.leftAngle;
        if (rightSlider) rightSlider.value = String(visionState.rightAngle);
      }
      syncReadouts();
    });
    rightSlider?.addEventListener('input', () => {
      visionState.rightAngle = Number(rightSlider.value);
      if (visionState.mode === 'lock') {
        visionState.leftAngle = visionState.rightAngle;
        if (leftSlider) leftSlider.value = String(visionState.leftAngle);
      }
      syncReadouts();
    });

    canvas.addEventListener('click', () => {
      visionState.mode = visionState.mode === 'dual' ? 'lock' : 'dual';
      document.querySelectorAll('[data-v2-eye-mode]').forEach((b) => {
        b.classList.toggle('active', b.dataset.v2EyeMode === visionState.mode);
      });
      if (visionState.mode === 'lock') {
        visionState.leftAngle = 0;
        visionState.rightAngle = 0;
        if (leftSlider) leftSlider.value = '0';
        if (rightSlider) rightSlider.value = '0';
      }
      syncReadouts();
      playSfx('click');
    });

    function drawChannel(x0, w, label, angleDeg, channelType, time) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(x0, 0, w, H);
      ctx.clip();

      const uvOn = visionState.spectrum === 'uv';
      const chamOn = visionState.spectrum !== 'human';
      const bg = ctx.createLinearGradient(x0, 0, x0, H);
      if (uvOn) {
        bg.addColorStop(0, '#070217');
        bg.addColorStop(1, '#1A0B3B');
      } else if (chamOn) {
        bg.addColorStop(0, '#082019');
        bg.addColorStop(1, '#11382B');
      } else {
        bg.addColorStop(0, '#0F1C1A');
        bg.addColorStop(1, '#162620');
      }
      ctx.fillStyle = bg;
      ctx.fillRect(x0, 0, w, H);

      const panOffset = -(angleDeg / 180) * 140;

      // Layered rainforest leaves with midrib veins
      for (let i = 0; i < 6; i++) {
        const lx = x0 + ((i * 110 + panOffset + 380) % (w + 130)) - 65;
        const ly = 72 + (i % 3) * 112;
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(i % 2 ? 0.35 : -0.35);
        ctx.fillStyle = uvOn ? 'rgba(91, 33, 182, 0.32)' : 'rgba(16, 185, 129, 0.16)';
        ctx.strokeStyle = uvOn ? 'rgba(167, 139, 250, 0.28)' : 'rgba(110, 231, 183, 0.22)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-48, 0);
        ctx.quadraticCurveTo(0, -24, 48, 0);
        ctx.quadraticCurveTo(0, 24, -48, 0);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-42, 0);
        ctx.lineTo(42, 0);
        ctx.stroke();
        ctx.restore();
      }

      if (channelType === 'predator') {
        const hx = x0 + w * 0.5 + panOffset * 0.45 + Math.sin(time * 1.4) * 28;
        const hy = 165 + Math.cos(time * 1.1) * 14;
        drawHawkSilhouette(ctx, hx, hy, 0.92, time, uvOn ? '#F43F5E' : '#F59E0B');

        ctx.strokeStyle = 'rgba(244, 63, 94, 0.78)';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.arc(hx, hy, 42, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.fillRect(hx - 76, hy - 68, 152, 22);
        ctx.fillStyle = '#FDA4AF';
        ctx.font = '700 11px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(L('⚠️ JASTRZĄB (TYŁ)', '⚠️ HAWK (REAR)'), hx, hy - 53);
        ctx.textAlign = 'left';
      } else {
        const ix = x0 + w * 0.5 + panOffset * 0.45 + Math.cos(time * 1.8) * 30;
        const iy = 185 + Math.sin(time * 2.2) * 18;
        const fx = ix - 36;
        const fy = iy + 68;

        // Tropical Flower with UV-A Nectar Guides
        for (let p = 0; p < 5; p++) {
          const ang = (p * Math.PI * 2) / 5 + 0.2;
          ctx.save();
          ctx.translate(fx, fy);
          ctx.rotate(ang);
          ctx.fillStyle = chamOn ? 'rgba(232, 121, 249, 0.42)' : 'rgba(244, 114, 182, 0.28)';
          ctx.strokeStyle = uvOn ? '#22D3EE' : 'rgba(255,255,255,0.22)';
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.ellipse(18, 0, 16, 8, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
        ctx.fillStyle = chamOn ? '#A855F7' : '#FBBF24';
        ctx.beginPath();
        ctx.arc(fx, fy, 8, 0, Math.PI * 2);
        ctx.fill();
        if (chamOn) {
          ctx.strokeStyle = '#22D3EE';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(fx, fy, 26, 0, Math.PI * 2);
          ctx.stroke();
        }

        // High-detail prey insect
        drawInsectSprite(ctx, 'fly', ix, iy, time, uvOn);

        if (uvOn) {
          ctx.strokeStyle = '#22D3EE';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(ix, iy, 24, 0, Math.PI * 2);
          ctx.stroke();
        }

        ctx.fillStyle = 'rgba(6, 10, 15, 0.84)';
        ctx.fillRect(ix - 66, iy - 48, 132, 20);
        ctx.fillStyle = '#6EE7B7';
        ctx.font = '700 11px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(L('🪰 OFIARA (PRZÓD)', '🪰 PREY TARGET'), ix, iy - 34);
        ctx.textAlign = 'left';
      }

      // Circular turret vignette reticle
      const cx = x0 + w / 2, cy = H / 2;
      ctx.strokeStyle = visionState.mode === 'lock' ? 'rgba(16, 185, 129, 0.9)' : 'rgba(255, 255, 255, 0.24)';
      ctx.lineWidth = visionState.mode === 'lock' ? 3 : 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, Math.min(w, H) * 0.36, 0, Math.PI * 2);
      ctx.stroke();

      // Label pill
      ctx.fillStyle = 'rgba(5, 9, 14, 0.85)';
      ctx.fillRect(x0 + 12, 12, Math.min(w - 24, 215), 28);
      ctx.fillStyle = '#F8FAFC';
      ctx.font = '700 12px "JetBrains Mono", monospace';
      ctx.fillText(`${label} (${angleDeg > 0 ? '+' : ''}${angleDeg}°)`, x0 + 20, 30);

      ctx.restore();
    }

    function drawVision(dt) {
      visionState.t += dt;
      ctx.clearRect(0, 0, W, H);
      if (visionState.mode === 'dual') {
        drawChannel(0, W / 2 - 2, L('OKO LEWE', 'LEFT EYE'), visionState.leftAngle, 'predator', visionState.t);
        drawChannel(W / 2 + 2, W / 2 - 2, L('OKO PRAWE', 'RIGHT EYE'), visionState.rightAngle, 'prey', visionState.t);
        ctx.fillStyle = '#0B121C';
        ctx.fillRect(W / 2 - 2, 0, 4, H);
      } else {
        drawChannel(0, W, L('SYNCHRONIZACJA 3D +15%', '3D LOCK-ON +15%'), visionState.rightAngle, 'prey', visionState.t);
        ctx.strokeStyle = '#10B981';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(W / 2 - 24, H / 2);
        ctx.lineTo(W / 2 + 24, H / 2);
        ctx.moveTo(W / 2, H / 2 - 24);
        ctx.lineTo(W / 2, H / 2 + 24);
        ctx.stroke();
      }
    }

    labRenderFns.vision = drawVision;
    labSyncFns.vision = syncReadouts;
    syncReadouts();
  }

  // Lab 2: Photonic Nanocrystals Bragg Lattice
  let nanoState = { spacing: 154, temp: 26, bg: 'leaves', checkerboard: false, t: 0 };

  function wavelengthToColor(spacing, temp) {
    // Bragg approx: 130nm -> 455nm (blue/violet), 154nm -> 485nm (+yellow filter = green), 185nm -> 575nm (yellow/orange), 208nm -> 635nm (red)
    const lambda = Math.round(310 + (spacing - 130) * 3.9);
    let r, g, b;
    if (temp < 19) {
      // Cold melanin darkening
      r = 55; g = 65; b = 75;
    } else if (spacing < 145) {
      r = 14; g = 185; b = 225;
    } else if (spacing < 168) {
      r = 16; g = 195; b = 122;
    } else if (spacing < 188) {
      r = 245; g = 178; b = 28;
    } else {
      r = 239; g = 68; b = 82;
    }
    const dim = temp < 20 ? 0.68 : 1;
    const hex = `rgb(${Math.round(r * dim)}, ${Math.round(g * dim)}, ${Math.round(b * dim)})`;
    return { lambda, hex };
  }

  function initNanocrystalLab() {
    const canvas = document.getElementById('v2NanoCanvas');
    if (!canvas) return;
    const W = 760, H = 430;
    const ctx = setupHiDpiCanvas(canvas, W, H);

    const spacingSlider = document.getElementById('v2NanoSpacingSlider');
    const spacingVal = document.getElementById('v2NanoSpacingVal');
    const tempSlider = document.getElementById('v2NanoTempSlider');
    const tempVal = document.getElementById('v2NanoTempVal');
    const swatch = document.getElementById('v2NanoSkinSwatch');
    const waveVal = document.getElementById('v2NanoWavelengthVal');
    const absorbVal = document.getElementById('v2NanoAbsorbVal');
    const explain = document.getElementById('v2NanoExplainText');
    const checkerBtn = document.getElementById('v2NanoCheckerBtn');

    function syncNanoUI() {
      const { lambda, hex } = wavelengthToColor(nanoState.spacing, nanoState.temp);
      if (spacingVal) spacingVal.textContent = `${nanoState.spacing} nm`;
      if (tempVal) tempVal.textContent = `${nanoState.temp} °C`;
      if (swatch) swatch.style.background = hex;
      if (waveVal) waveVal.textContent = `~${lambda} nm`;
      const nirReflect = Math.min(88, Math.max(25, Math.round(32 + (nanoState.temp - 15) * 2.4)));
      if (absorbVal) absorbVal.textContent = `${nirReflect}%`;

      if (explain) {
        if (nanoState.checkerboard) {
          explain.textContent = L(
            'MIT OBALONY! Choć kameleon stoi na biało-czarnej szachownicy, jego skóra NIE tworzy kratki. Barwa zależy od rozstawu kryształów guaniny w S-irydoforach i genetycznej palety gatunku.',
            'MYTH BUSTED! Standing on a checkerboard does NOT turn a chameleon checkered. Skin color comes from tunable guanine nanocrystal spacing and species-specific pigment limits.'
          );
        } else if (nanoState.temp < 19) {
          explain.textContent = L(
            'Niska temperatura (<19°C): melanofory wysyłają ciemny pigment bliżej powierzchni, aby pochłaniać jak najwięcej ciepła słonecznego.',
            'Cool temperature (<19°C): melanophores disperse dark melanin near the surface to absorb maximum solar heat.'
          );
        } else if (nanoState.spacing > 186) {
          explain.textContent = L(
            'Wysokie pobudzenie: rozciągnięta siatka kryształów (>186 nm) odbija długie fale czerwone i pomarańczowe, sygnalizując rywalowi gotowość do obrony.',
            'High arousal: stretched crystal lattice (>186 nm) reflects long red-orange wavelengths as a bold rival warning.'
          );
        } else {
          explain.textContent = L(
            'Górne S-irydofory odbijają światło niebiesko-zielone metodą interferencji Bragga, a głębsze D-irydofory odbijają promieniowanie cieplne (NIR), chroniąc przed przegrzaniem.',
            'Upper S-iridophores reflect blue/green via Bragg interference, while deeper D-iridophores reflect near-infrared (NIR) light to prevent overheating.'
          );
        }
      }
    }

    spacingSlider?.addEventListener('input', () => {
      nanoState.spacing = Number(spacingSlider.value);
      nanoState.checkerboard = false;
      checkerBtn?.classList.remove('active');
      syncNanoUI();
    });
    tempSlider?.addEventListener('input', () => {
      nanoState.temp = Number(tempSlider.value);
      syncNanoUI();
    });

    document.querySelectorAll('[data-v2-nano-bg]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-v2-nano-bg]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        nanoState.bg = btn.dataset.v2NanoBg;
        nanoState.checkerboard = false;
        checkerBtn?.classList.remove('active');
        syncNanoUI();
        playSfx('click');
      });
    });

    checkerBtn?.addEventListener('click', () => {
      nanoState.checkerboard = !nanoState.checkerboard;
      checkerBtn.classList.toggle('active', nanoState.checkerboard);
      syncNanoUI();
      playSfx(nanoState.checkerboard ? 'warn' : 'click');
    });

    function drawNano(dt) {
      nanoState.t += dt;
      ctx.clearRect(0, 0, W, H);
      const { lambda, hex } = wavelengthToColor(nanoState.spacing, nanoState.temp);
      const splitX = W * 0.56;

      // Left half: Nanocrystal Lattice Microscope (Zero text/wave overlap!)
      ctx.fillStyle = '#070D16';
      ctx.fillRect(0, 0, splitX, H);

      // Dedicated Header Strip
      ctx.fillStyle = '#0B1320';
      ctx.fillRect(0, 0, splitX, 44);
      ctx.fillStyle = '#F8FAFC';
      ctx.font = '700 12px "JetBrains Mono", monospace';
      ctx.fillText(`λ = ${lambda} nm  •  d = ${nanoState.spacing} nm`, 16, 27);

      // Upper Epidermis + Yellow Xanthophore Layer
      ctx.fillStyle = 'rgba(250, 204, 21, 0.16)';
      ctx.fillRect(0, 46, splitX, 40);
      ctx.fillStyle = '#FDE047';
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.fillText(L('WARSTWA KSANTOFORÓW (Żółty filtr)', 'XANTHOPHORE LAYER (Yellow filter)'), 16, 70);

      // S-Iridophore Chamber Label
      ctx.fillStyle = 'rgba(148, 163, 184, 0.72)';
      ctx.font = '600 10px "JetBrains Mono", monospace';
      ctx.fillText(L('SIATKA NANOKRYSZTAŁÓW GUANINY (S-IRYDOFORY):', 'GUANINE NANOCRYSTAL LATTICE (S-IRIDOPHORES):'), 16, 108);

      // Hexagonal faceted guanine crystals spaced dynamically from slider
      const cellGap = 24 + ((nanoState.spacing - 130) / 80) * 24;
      const startX = 38, startY = 138;
      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 6; col++) {
          const cx = startX + col * cellGap + (row % 2) * (cellGap * 0.5);
          if (cx > splitX - 118) continue;
          const cy = startY + row * Math.min(34, cellGap * 0.76);
          const pulse = Math.sin(nanoState.t * 3 + col * 0.5 + row * 0.7) * 1.2;
          ctx.save();
          ctx.translate(cx, cy + pulse * 0.35);
          ctx.fillStyle = hex;
          ctx.strokeStyle = 'rgba(255,255,255,0.5)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(-11, -3);
          ctx.lineTo(0, -7);
          ctx.lineTo(11, -3);
          ctx.lineTo(11, 4);
          ctx.lineTo(0, 8);
          ctx.lineTo(-11, 4);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      }

      // Dedicated Right-Side Optical Light Beam Window (never touches left labels!)
      const optX = splitX - 88;
      ctx.fillStyle = 'rgba(255,255,255,0.03)';
      ctx.fillRect(optX, 94, 78, 224);
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.strokeRect(optX, 94, 78, 224);

      // White incoming light arrow
      ctx.strokeStyle = 'rgba(248, 250, 252, 0.7)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(optX + 20, 102);
      ctx.lineTo(optX + 20, 200);
      ctx.lineTo(optX + 15, 191);
      ctx.moveTo(optX + 20, 200);
      ctx.lineTo(optX + 25, 191);
      ctx.stroke();

      // Bragg reflected monochrome wave going upward
      ctx.strokeStyle = hex;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      for (let y = 205; y >= 102; y -= 4) {
        const x = optX + 52 + Math.sin(y * 0.22 - nanoState.t * 7) * 8;
        if (y === 205) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.fillStyle = '#CBD5E1';
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.fillText('Bragg λ', optX + 16, 306);

      // Deep D-iridophore thermal layer
      ctx.fillStyle = 'rgba(249, 115, 22, 0.14)';
      ctx.fillRect(0, 326, splitX, 104);
      ctx.fillStyle = '#FDBA74';
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.fillText(L('GŁĘBOKIE D-IRYDOFORY (Odbicie ciepła NIR)', 'DEEP D-IRIDOPHORES (NIR Heat shield)'), 16, 352);

      // Larger D-iridophore thermal blocks + upward NIR bounce
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = 'rgba(251, 146, 60, 0.45)';
        ctx.strokeStyle = '#FB923C';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(42 + i * 54, 386, 16, 10, 0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.strokeStyle = '#FB923C';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(optX + 52, 378);
      ctx.lineTo(optX + 52, 336);
      ctx.lineTo(optX + 47, 344);
      ctx.moveTo(optX + 52, 336);
      ctx.lineTo(optX + 57, 344);
      ctx.stroke();

      // Right half: Painted Canopy / Checkerboard Biome + Detailed Chameleon
      const rx = splitX, rw = W - splitX;
      ctx.save();
      ctx.beginPath();
      ctx.rect(rx, 0, rw, H);
      ctx.clip();

      if (nanoState.checkerboard) {
        const sq = 38;
        for (let y = 0; y < H; y += sq) {
          for (let x = rx; x < W; x += sq) {
            const isLight = ((Math.floor((x - rx) / sq) + Math.floor(y / sq)) % 2) === 0;
            ctx.fillStyle = isLight ? '#E2E8F0' : '#0F172A';
            ctx.fillRect(x, y, sq, sq);
          }
        }
      } else {
        const bgMap = {
          leaves: ['#064E3B', '#0D9488'],
          bark: ['#291D15', '#5C4033'],
          sun: ['#78350F', '#D97706'],
          night: ['#070B19', '#1E1B4B']
        };
        const pair = bgMap[nanoState.bg] || bgMap.leaves;
        const g = ctx.createLinearGradient(rx, 0, rx, H);
        g.addColorStop(0, pair[0]);
        g.addColorStop(1, pair[1]);
        ctx.fillStyle = g;
        ctx.fillRect(rx, 0, rw, H);

        // Biome atmospheric details
        if (nanoState.bg === 'night') {
          ctx.fillStyle = 'rgba(226, 232, 240, 0.85)';
          ctx.beginPath();
          ctx.arc(rx + rw - 52, 52, 18, 0, Math.PI * 2);
          ctx.fill();
        } else if (nanoState.bg === 'sun') {
          ctx.fillStyle = 'rgba(253, 224, 71, 0.2)';
          ctx.beginPath();
          ctx.arc(rx + rw - 40, 44, 52, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Perched woody branch & leaves inside right preview
      drawBranchWithLeaves(ctx, rx - 10, 294, rx + rw * 0.5, 276, rx + rw + 12, 286, {
        thickness: 20,
        barkColor: nanoState.bg === 'bark' ? '#3B2518' : '#523828',
        leafAlpha: nanoState.checkerboard ? 0.25 : 0.78
      });

      // Unmistakable high-detail Panther Chameleon displaying live crystal color
      const secCol = nanoState.temp < 19 ? '#1E293B' : '#0F172A';
      const stripeCol = nanoState.temp < 19 ? 'rgba(148, 163, 184, 0.55)' : 'rgba(255, 255, 255, 0.45)';
      drawDetailedChameleon(ctx, rx + rw * 0.5, 230, 1.05, {
        primary: hex,
        secondary: secCol,
        stripe: stripeCol,
        crest: hex,
        eyeAngle: Math.sin(nanoState.t * 1.4) * 0.6
      });

      if (nanoState.checkerboard) {
        ctx.fillStyle = 'rgba(244, 63, 94, 0.94)';
        ctx.fillRect(rx + 16, 16, rw - 32, 42);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '800 12px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(L('BRAK WZORU SZACHOWNICY!', 'NO CHECKERBOARD PATTERN!'), rx + rw * 0.5, 42);
        ctx.textAlign = 'left';
      }
      ctx.restore();
    }

    labRenderFns.nanocrystal = drawNano;
    labSyncFns.nanocrystal = syncNanoUI;
    syncNanoUI();
  }

  // Lab 3: Ballistic Tongue Physics
  const TONGUE_SPECIES = {
    brookesia: { g: 260, lenScale: 2.0, ms: 12 },
    panther: { g: 41, lenScale: 1.5, ms: 24 },
    veiled: { g: 50, lenScale: 1.6, ms: 21 }
  };
  let tongueState = {
    species: 'panther',
    distPct: 135,
    temp: 24,
    speed: 0.2,
    firing: false,
    progress: 0,
    trace: []
  };

  function initTongueLab() {
    const canvas = document.getElementById('v2TongueCanvas');
    if (!canvas) return;
    const W = 760, H = 430;
    const ctx = setupHiDpiCanvas(canvas, W, H);

    const distSlider = document.getElementById('v2TongueDistSlider');
    const distVal = document.getElementById('v2TongueDistVal');
    const tempSlider = document.getElementById('v2TongueTempSlider');
    const tempVal = document.getElementById('v2TongueTempVal');
    const fireBtn = document.getElementById('v2FireTongueLabBtn');
    const gVal = document.getElementById('v2TongueGVal');
    const timeVal = document.getElementById('v2TongueTimeVal');
    const phaseText = document.getElementById('v2TonguePhaseText');

    function syncTongueUI() {
      const sp = TONGUE_SPECIES[tongueState.species];
      if (distVal) distVal.textContent = `${tongueState.distPct}%`;
      if (tempVal) tempVal.textContent = `${tongueState.temp} °C`;
      const adjustedMs = Math.round(sp.ms * (tongueState.distPct / 135) * (tongueState.temp < 20 ? 1.08 : 1));
      if (gVal) gVal.textContent = `${sp.g} G`;
      if (timeVal) timeVal.textContent = `${adjustedMs} ms`;
      if (!tongueState.firing && phaseText) {
        phaseText.textContent = L(
          'Gotowy do wystrzału: wybierz gatunek, dystans i tempo zwolnionego filmu, aby obejrzeć 4 fazy katapulty kolagenowej na kości gnykowej.',
          'Ready to fire: choose a species, target distance, and slow-motion speed to observe all 4 phases of the collagen catapult on the hyoid horn.'
        );
      }
    }

    document.querySelectorAll('[data-v2-tongue-species]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-v2-tongue-species]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        tongueState.species = btn.dataset.v2TongueSpecies;
        syncTongueUI();
        playSfx('click');
      });
    });

    document.querySelectorAll('[data-v2-tongue-speed]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-v2-tongue-speed]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        tongueState.speed = Number(btn.dataset.v2TongueSpeed);
        playSfx('click');
      });
    });

    distSlider?.addEventListener('input', () => {
      tongueState.distPct = Number(distSlider.value);
      syncTongueUI();
    });
    tempSlider?.addEventListener('input', () => {
      tongueState.temp = Number(tempSlider.value);
      syncTongueUI();
    });

    function fireTongue() {
      tongueState.firing = true;
      tongueState.progress = 0;
      tongueState.trace = [];
      playSfx('tongue');
    }

    fireBtn?.addEventListener('click', fireTongue);
    canvas.addEventListener('click', fireTongue);

    function drawTongue(dt) {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#060B12';
      ctx.fillRect(0, 0, W, H);

      const sp = TONGUE_SPECIES[tongueState.species];
      const mouthX = 165, mouthY = 175;
      const targetX = mouthX + 120 + ((tongueState.distPct - 50) / 140) * 395;
      const targetY = 160;

      if (tongueState.firing) {
        tongueState.progress += dt * tongueState.speed * 1.15;
        if (tongueState.progress >= 1) {
          tongueState.firing = false;
          tongueState.progress = 0;
          if (phaseText) {
            phaseText.textContent = L(
              `Ukończono cykl balistyczny (${sp.g} G)! Zauważ, że nawet przy ${tongueState.temp}°C elastyczny odrzut kolagenu pozostaje niemal tak samo szybki.`,
              `Ballistic cycle complete (${sp.g} G)! Notice that even at ${tongueState.temp}°C, elastic collagen recoil remains nearly full speed.`
            );
          }
        }
      }

      const p = tongueState.progress;
      let ext = 0;
      let captured = false;
      if (tongueState.firing) {
        if (p < 0.22) {
          ext = 0.05;
          if (phaseText) phaseText.textContent = L('Faza 1/4: Ściskanie sprężynujących osłonek kolagenowych na kości gnykowej...', 'Phase 1/4: Loading elastic collagen sheaths along hyoid bone...');
        } else if (p < 0.48) {
          ext = (p - 0.22) / 0.26;
          if (phaseText) phaseText.textContent = L(`Faza 2/4: Wyrzut katapultowy! Przeciążenie ${sp.g} G!`, `Phase 2/4: Catapult launch! Peak acceleration ${sp.g} G!`);
        } else if (p < 0.62) {
          ext = 1;
          captured = true;
          if (phaseText) phaseText.textContent = L('Faza 3/4: Przyssawka + lepki śluz (400× gęstszy od wody) chwytają ofiarę!', 'Phase 3/4: Suction tip + 400× viscous mucus lock onto prey!');
        } else {
          ext = Math.max(0, 1 - (p - 0.62) / 0.38);
          captured = true;
          if (phaseText) phaseText.textContent = L('Faza 4/4: Kontrolowane wciągnięcie zdobyczy do pyska.', 'Phase 4/4: Controlled muscular retraction of prey.');
        }
        const gCur = p >= 0.22 && p <= 0.48 ? sp.g * Math.sin(((p - 0.22) / 0.26) * Math.PI) : 4;
        tongueState.trace.push(gCur);
        if (tongueState.trace.length > 90) tongueState.trace.shift();
      }

      // Ruler grid & measurement ticks
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.lineWidth = 1;
      for (let gx = 165; gx < W - 30; gx += 75) {
        ctx.beginPath();
        ctx.moveTo(gx, 28);
        ctx.lineTo(gx, 285);
        ctx.stroke();
      }

      // Twig perch under cricket
      drawBranchWithLeaves(ctx, targetX - 55, 195, targetX, 185, targetX + 75, 192, { thickness: 10, leafAlpha: 0.7 });

      // Detailed Panther Chameleon Forebody + Hyoid Ballistic Cutaway
      drawDetailedChameleon(ctx, 76, 178, 0.95, {
        jawOpen: ext > 0.02 || (tongueState.firing && p < 0.22) ? 0.9 : 0,
        eyeAngle: 0
      });

      // Internal Hyoid Launch Bone & Elastic Collagen Sheath Rings
      ctx.strokeStyle = 'rgba(248, 250, 252, 0.65)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(138, 176);
      ctx.lineTo(180, 173);
      ctx.stroke();
      if (tongueState.firing && p < 0.25) {
        for (let r = 0; r < 4; r++) {
          ctx.strokeStyle = '#FCD34D';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(150 + r * 7, 175, 7, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // Active prey cricket
      const curTipX = mouthX + (targetX - mouthX) * ext;
      const curTipY = mouthY + (targetY - mouthY) * ext;
      const bugX = captured ? curTipX : targetX;
      const bugY = captured ? curTipY : targetY + Math.sin(performance.now() * 0.006) * 4;

      // Glossy Ballistic Tongue & Suction Pad
      if (ext > 0.01) {
        ctx.strokeStyle = '#FB7185';
        ctx.lineWidth = 7.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(mouthX, mouthY);
        ctx.lineTo(curTipX, curTipY);
        ctx.stroke();

        ctx.fillStyle = '#F43F5E';
        ctx.beginPath();
        ctx.ellipse(curTipX, curTipY, 13, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
        ctx.beginPath();
        ctx.arc(curTipX + 2, curTipY - 3, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Detailed Cricket Prey
      drawInsectSprite(ctx, 'cricket', bugX, bugY, performance.now() * 0.001, false);

      // Bottom G-Force Oscilloscope Graph with filled glow
      ctx.fillStyle = '#09111B';
      ctx.fillRect(24, 304, W - 48, 102);
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.35)';
      ctx.strokeRect(24, 304, W - 48, 102);

      ctx.fillStyle = '#94A3B8';
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.fillText(L(`OSCYLOGRAM PRZECIĄŻENIA (SZCZYT: ${sp.g} G)`, `G-FORCE OSCILLOSCOPE (PEAK: ${sp.g} G)`), 36, 324);

      if (tongueState.trace.length > 1) {
        ctx.beginPath();
        tongueState.trace.forEach((gv, idx) => {
          const px = 36 + (idx / 90) * (W - 72);
          const py = 396 - (gv / sp.g) * 60;
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.strokeStyle = '#10B981';
        ctx.lineWidth = 2.6;
        ctx.stroke();
        ctx.lineTo(36 + ((tongueState.trace.length - 1) / 90) * (W - 72), 398);
        ctx.lineTo(36, 398);
        ctx.closePath();
        ctx.fillStyle = 'rgba(16, 185, 129, 0.16)';
        ctx.fill();
      }
    }

    labRenderFns.tongue = drawTongue;
    labSyncFns.tongue = syncTongueUI;
    syncTongueUI();
  }

  // Lab 4: Vibrations & Leaf-Walk
  let vibState = { freq: 320, leafWalk: false, t: 0 };

  function initVibrationLab() {
    const canvas = document.getElementById('v2VibCanvas');
    if (!canvas) return;
    const W = 760, H = 430;
    const ctx = setupHiDpiCanvas(canvas, W, H);

    const slider = document.getElementById('v2VibFreqSlider');
    const freqVal = document.getElementById('v2VibFreqVal');
    const toneBtn = document.getElementById('v2PlayVibToneBtn');
    const leafBtn = document.getElementById('v2LeafWalkToggleBtn');
    const chamSens = document.getElementById('v2VibChameleonSens');
    const humSens = document.getElementById('v2VibHumanSens');
    const explain = document.getElementById('v2VibExplain');

    function syncVibUI() {
      const f = vibState.freq;
      if (freqVal) freqVal.textContent = `${f} Hz`;
      const chamPct = f <= 700 ? Math.round(98 - Math.abs(f - 360) * 0.14) : Math.max(8, Math.round(45 - (f - 700) * 0.015));
      const humPct = f < 100 ? 60 : f <= 3500 ? 94 : 88;
      if (chamSens) chamSens.textContent = chamPct > 70 ? `${chamPct}% (${L('Optimum', 'Peak')})` : `${chamPct}% (${L('Słabe', 'Low')})`;
      if (humSens) humSens.textContent = `${humPct}% (${L('Szerokopasmowe', 'Broadband')})`;
      if (leafBtn) {
        leafBtn.textContent = vibState.leafWalk
          ? L('🛑 Wyłącz symulację „chodu liścia”', '🛑 Stop Leaf-Walk simulation')
          : L('🍃 Włącz symulację „chodu liścia” (Leaf-Walk)', '🍃 Toggle “Leaf-Walk” Camouflage');
      }

      if (explain) {
        if (vibState.leafWalk) {
          explain.textContent = L(
            'Symulacja Chodu Liścia AKTYWNA: Kameleon kołysze się przód-tył dokładnie w rytmie podmuchów wiatru. Algorytm wzrokowy drapieżnika uznaje go za drgający liść!',
            'Leaf-Walk Simulation ACTIVE: The chameleon sways rhythmically in phase with wind gusts. A predator’s motion detector classifies it as windblown foliage!'
          );
        } else if (f >= 180 && f <= 620) {
          explain.textContent = L(
            `Częstotliwość ${f} Hz trafia w złote pasmo rezonansu kości szczęki i płuc kameleona — idealne do wykrywania kroków na gałęzi!`,
            `${f} Hz hits the chameleon’s prime jawbone & lung resonance band (200–600 Hz)—ideal for sensing footsteps along branches!`
          );
        } else {
          explain.textContent = L(
            `Przy ${f} Hz kameleon odbiera dźwięk znacznie słabiej niż człowiek z błoną bębenkową, lecz silne drgania mechaniczne gałęzi nadal są wyczuwalne.`,
            `At ${f} Hz air conduction sensitivity drops sharply compared to a human eardrum, though heavy branch vibrations remain detectable.`
          );
        }
      }
    }

    slider?.addEventListener('input', () => {
      vibState.freq = Number(slider.value);
      syncVibUI();
    });
    toneBtn?.addEventListener('click', () => {
      playToneHz(Math.min(1800, vibState.freq));
    });
    leafBtn?.addEventListener('click', () => {
      vibState.leafWalk = !vibState.leafWalk;
      leafBtn.classList.toggle('active', vibState.leafWalk);
      leafBtn.textContent = vibState.leafWalk
        ? L('🛑 Wyłącz symulację „chodu liścia”', '🛑 Stop Leaf-Walk simulation')
        : L('🍃 Włącz symulację „chodu liścia” (Leaf-Walk)', '🍃 Start Leaf-Walk camouflage');
      syncVibUI();
      playSfx('click');
    });

    function drawVib(dt) {
      vibState.t += dt;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#070C14';
      ctx.fillRect(0, 0, W, H);

      // Top zone: Bone Conduction Curve & Wave Comparison
      ctx.fillStyle = '#94A3B8';
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.fillText(L('REZONANS KOSTNY KAMELEONA (200–600 Hz) vs BŁONA BĘBENKOWA', 'CHAMELEON BONE CONDUCTION (200–600 Hz) vs EARDRUM'), 24, 26);

      // Shaded 200-600 Hz sweet-spot band
      const bandX1 = 24 + ((200 - 50) / 3950) * (W - 48);
      const bandX2 = 24 + ((600 - 50) / 3950) * (W - 48);
      ctx.fillStyle = 'rgba(16, 185, 129, 0.14)';
      ctx.fillRect(bandX1, 40, bandX2 - bandX1, 135);
      ctx.fillStyle = '#6EE7B7';
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.fillText('200–600 Hz', bandX1 + 4, 56);

      // Current frequency cursor
      const cursorX = 24 + ((vibState.freq - 50) / 3950) * (W - 48);
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.75)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(cursorX, 40);
      ctx.lineTo(cursorX, 175);
      ctx.stroke();
      ctx.setLineDash([]);

      const amp = vibState.freq <= 650 ? 34 : 11;
      ctx.strokeStyle = '#10B981';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      for (let x = 24; x < W - 24; x += 4) {
        const y = 112 + Math.sin(x * (vibState.freq / 8500) + vibState.t * 8) * amp;
        if (x === 24) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Bottom zone: Branch Seismograph & Leaf-Walk Predator Radar
      ctx.fillStyle = 'rgba(255,255,255,0.03)';
      ctx.fillRect(24, 190, W - 48, 222);

      const windX = Math.sin(vibState.t * 2.1) * 16;
      // Animated wind streamlines
      ctx.strokeStyle = 'rgba(103, 232, 249, 0.18)';
      ctx.lineWidth = 1.5;
      for (let w = 0; w < 4; w++) {
        const wy = 245 + w * 32;
        const wx = ((vibState.t * 90 + w * 180) % (W - 80)) + 40;
        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.lineTo(wx + 42, wy + Math.sin(vibState.t * 2 + w) * 4);
        ctx.stroke();
      }

      // Seismic ripples propagating along branch
      const vibAmp = vibState.freq <= 700 ? 4 : 1.5;
      drawBranchWithLeaves(ctx, 44, 344, W / 2, 332 + Math.sin(vibState.t * 6) * vibAmp, W - 44, 338, {
        thickness: 16,
        leafAlpha: 0.78
      });
      const rPhase = (vibState.t * 1.6) % 1;
      ctx.strokeStyle = `rgba(16, 185, 129, ${(1 - rPhase) * 0.55})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(W * 0.5, 340, 18 + rPhase * 95, Math.PI, Math.PI * 2);
      ctx.stroke();

      // Detailed Walking Chameleon swaying cleanly on the branch
      const cx = (W * 0.48) + (vibState.leafWalk ? windX : ((vibState.t * 36) % 160) - 80);
      drawDetailedChameleon(ctx, cx, 294, 0.78, {
        walkPhase: vibState.leafWalk ? windX * 0.15 : vibState.t * 2.8,
        eyeAngle: -0.2
      });

      // Predator motion detector badge
      const safe = vibState.leafWalk;
      ctx.fillStyle = safe ? 'rgba(16, 185, 129, 0.22)' : 'rgba(244, 63, 94, 0.26)';
      ctx.fillRect(40, 204, 365, 32);
      ctx.fillStyle = safe ? '#6EE7B7' : '#FDA4AF';
      ctx.font = '800 12px "JetBrains Mono", monospace';
      ctx.fillText(
        safe
          ? L('RADAR PTAKA: ZMYŁKA WIATREM (NIEWIDOCZNY)', 'BIRD RADAR: MASKED AS WINDBLOWN LEAF')
          : L('RADAR PTAKA: WYKRYTO RUCH LINIOWY!', 'BIRD RADAR: LINEAR MOTION DETECTED!'),
        52,
        224
      );
    }

    labRenderFns.vibration = drawVib;
    labSyncFns.vibration = syncVibUI;
    syncVibUI();
  }

  function initLabController() {
    initVisionLab();
    initNanocrystalLab();
    initTongueLab();
    initVibrationLab();

    const tabs = document.querySelectorAll('[data-v2-lab]');
    const panes = document.querySelectorAll('.v2-lab-pane');
    let sectionVisible = true;

    const labSection = document.getElementById('laboratorium');
    if (labSection && 'IntersectionObserver' in window) {
      const obs = new IntersectionObserver((entries) => {
        sectionVisible = entries[0].isIntersecting;
      }, { threshold: 0.05 });
      obs.observe(labSection);
    }

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const key = tab.dataset.v2Lab;
        activeLab = key;
        tabs.forEach((t) => t.classList.remove('active'));
        tab.classList.add('active', 'done');
        panes.forEach((p) => p.classList.toggle('active', p.id === `v2LabPane-${key}`));
        markDiscovered(key);
        playSfx('click');
      });
    });

    let last = performance.now();
    function loop(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (sectionVisible && labRenderFns[activeLab]) {
        labRenderFns[activeLab](dt);
      }
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  /* -------------------- SECTION 3: ANATOMY X-RAY & UV -------------------- */
  const ANATOMY_DATA = {
    eyes: {
      plBadge: 'Układ optyczny', enBadge: 'Optical system',
      plTitle: 'Oczy wieżyczkowe z soczewką ujemną', enTitle: 'Turret eyes with negative telephoto lens',
      plDesc: 'Zrośnięte stożkowate powieki zostawiają jedynie milimetrowy otwór źrenicy. Każde oko ma osobny zestaw mięśni oraz ujemną (wklęsłą) soczewkę i wydatną rogówkę, tworząc miniaturowy teleobiektyw o powiększeniu większym o ok. 15% niż u innych jaszczurek.',
      enDesc: 'Fused conical eyelids leave only a tiny pinhole aperture. Each eye has independent muscles and a negative concave lens paired with a convex cornea, forming a miniature telephoto system (~15% magnification boost).',
      plMetric: 'Zakres ruchu: 180° poziomo × 90° pionowo na każde oko • Widzenie UV-A',
      enMetric: 'Range: 180° horizontal × 90° vertical per eye • UV-A vision',
      plCmp: 'Porównanie z człowiekiem: Nasze oczy zawsze patrzą razem i polegają na paralaksie dwuocznej — kameleon mierzy dystans nawet jednym okiem przez szybką akomodację ostrości.',
      enCmp: 'Human comparison: Our eyes always move together and rely heavily on stereo disparity—a chameleon can gauge target distance with just one eye via rapid accommodation!'
    },
    casque: {
      plBadge: 'Czaszka & Biofluorescencja', enBadge: 'Skull & Biofluorescence',
      plTitle: 'Kask kostny i świecenie w świetle UV (365 nm)', enTitle: 'Bony casque & UV-A fluorescence (365 nm)',
      plDesc: 'Górna korona czaszki zbiera poranną rosę spływającą wprost ku pyskowi. W 2018 roku odkryto ponadto, że kostne guzki czaszki świecą pod światłem UV-A jasnoniebieskim światłem przenikającym przez cienkie łuski.',
      enDesc: 'The elevated casque channels morning dew toward the mouth. Remarkably, in 2018 researchers discovered its bony skull tubercles glow bright cyan under UV-A light through translucent skin windows.',
      plMetric: 'Odkrycie naukowe: 2018 r. • Emisja fluorescencyjna ~440 nm przy wzbudzeniu 365 nm',
      enMetric: 'Discovery: 2018 • ~440 nm cyan glow under 365 nm UV-A excitation',
      plCmp: 'Porównanie z człowiekiem: Ludzkie kości też wykazują słabą fluorescencję po preparacji, ale są głęboko ukryte pod skórą i mięśniami — u kameleona czaszka działa jak naturalny neon sygnałowy.',
      enCmp: 'Human comparison: Human bone is shielded beneath thick skin and muscle—chameleon skull tubercles act as living UV signaling patches.'
    },
    tongue: {
      plBadge: 'Broń balistyczna', enBadge: 'Ballistic weapon',
      plTitle: 'Katapulta językowa na kości gnykowej', enTitle: 'Elastic collagen catapult on the hyoid horn',
      plDesc: 'Mięśnie przyspieszające ściskają kilkanaście cylindrycznych pochewek z włókien kolagenowych nasuniętych na kość gnykową. Po zwolnieniu blokady sprężysta energia wyrzuca język do przodu bez opóźnień charakterystycznych dla mięśni zwierząt zmiennocieplnych.',
      enDesc: 'Accelerator muscles squeeze nested elastic collagen sheaths onto a tapered hyoid horn. Once released, stored elastic energy launches the tongue nearly independently of cold ambient temperature.',
      plMetric: 'Prędkość: do ~100 km/h w ok. 10 ms • Śluz na końcu ~400× bardziej lepki od śliny ludzkiej',
      enMetric: 'Acceleration: up to 260 Gs • Tip mucus ~400× more viscous than human saliva',
      plCmp: 'Porównanie z człowiekiem: Ludzki język to czysty hydrostat mięśniowy bez kości wsporczej działającej jak prowadnica katapulty.',
      enCmp: 'Human comparison: The human tongue is a muscular hydrostat—whereas chameleons evolved a rigid hyoid launch rail and elastic recoil springs.'
    },
    skin: {
      plBadge: 'Nanofotonika skóry', enBadge: 'Skin nanophotonics',
      plTitle: 'Dwie warstwy kryształów guaniny (S- i D-irydofory)', enTitle: 'Dual guanine nanocrystal layers (S- & D-iridophores)',
      plDesc: 'Powierzchniowe S-irydofory zawierają regularną siatkę nanokryształów guaniny — jej napinanie błyskawicznie zmienia odbijaną barwę. Głębsze D-irydofory mają większe kryształy odbijające bliską podczerwień (ciepło słońca).',
      enDesc: 'Upper S-iridophores tune crystal spacing to shift structural wavelengths dynamically, while deeper D-iridophores reflect near-infrared sunlight for thermal regulation.',
      plMetric: 'Skok rozstawu siatki: ok. 130 nm → 200+ nm • Czas zmiany barwy: 15–30 s',
      enMetric: 'Lattice shift: ~130 nm → 200+ nm • Full color shift in ~15–30 s',
      plCmp: 'Porównanie z człowiekiem: My posiadamy tylko jeden barwnik (melaninę) i zmieniamy odcień w ciągu dni — kameleon przestraja fizykę fal świetlnych w sekundach.',
      enCmp: 'Human comparison: Humans rely on static melanin synthesis over days, while chameleons modulate light interference in seconds.'
    },
    lungs: {
      plBadge: 'Układ oddechowy & obrona', enBadge: 'Respiration & defense',
      plTitle: 'Płuca z workami powietrznymi do nadymania sylwetki', enTitle: 'Air-sac lungs for defensive inflation',
      plDesc: 'Kameleon posiada długie uchyłki worków powietrznych biegnące w głąb jamy ciała. W zagrożeniu gwałtownie nabiera powietrza, spłaszczając boki ciała jak dysk — wydaje się drapieżnikowi dwukrotnie większy.',
      enDesc: 'Elongated lung air-sacs allow a threatened chameleon to inflate laterally like a flattened disc, suddenly doubling its apparent profile.',
      plMetric: 'Funkcja podwójna: Rezonans drgań akustycznych + optyczne powiększenie ciała w 1 s',
      enMetric: 'Dual purpose: Acoustic vibration chamber + instant 2× visual intimidation',
      plCmp: 'Porównanie z człowiekiem: Ludzkie płuca są zwarte wewnątrz sztywnej klatki piersiowej i nie służą do zmiany obrysu sylwetki.',
      enCmp: 'Human comparison: Human lungs sit inside a rigid ribcage and cannot visibly inflate body dimensions.'
    },
    feet: {
      plBadge: 'Lokomocja nadrzewna', enBadge: 'Arboreal grip',
      plTitle: 'Stopy szczypcowe (Zygodaktylia 2+3 / 3+2)', enTitle: 'Pincer feet (Zygodactyl 2+3 / 3+2 grip)',
      plDesc: 'Palce każdej kończyny są zrośnięte w dwa przeciwstawne pakiety zakończone ostrymi pazurkami. U przednich łap trzy palce są od wewnątrz, dwa od zewnątrz; u tylnych — odwrotnie! Daje to żelazny chwyt na cieńszych gałązkach nawet podczas wichury.',
      enDesc: 'Toes fuse into opposing mittens (3-in/2-out on forefeet, 2-in/3-out on hindfeet), creating effortless mechanical lock around slender twigs.',
      plMetric: 'Siła chwytu: Zwierzę może bezpiecznie spać na cienkiej gałęzi, nie puszczając nawet przy wietrze',
      enMetric: 'Locking geometry: Maintains secure branch grip effortlessly even while asleep',
      plCmp: 'Porównanie z człowiekiem: Nasza dłoń ma przeciwstawny kciuk, ale stopy dawno utraciły tę zdolność na rzecz dwunożnego chodu.',
      enCmp: 'Human comparison: Only human hands keep an opposable thumb; chameleons possess four full-time climbing clamps.'
    },
    tail: {
      plBadge: 'Piąta kończyna', enBadge: 'Fifth limb',
      plTitle: 'Chwytny ogon — UWAGA: Nigdy nie odrasta!', enTitle: 'Prehensile tail — WARNING: Does NOT regrow!',
      plDesc: 'Silnie umięśniony ogon zwija się w spiralę niczym sprężyna zwojowa lub oplata gałąź jako asekuracja podczas wyrzutu języka. W przeciwieństwie do większości jaszczurek nie ulega autotomii i utrata ogona jest nieodwracalna.',
      enDesc: 'Packed with muscle, the prehensile tail coils neatly or anchors the body during ballistic tongue recoil. Unlike geckos, chameleons CANNOT drop or regenerate their tail.',
      plMetric: 'Autotomia: BRAK (0% regeneracji) • Stanowi do ~50% całkowitej długości ciała',
      enMetric: 'Autotomy: NONE (0% regeneration) • Up to ~50% of total body length',
      plCmp: 'Porównanie z człowiekiem: Człowiek zachował jedynie szczątkową kość ogonową — dla kameleona ogon jest jak piąta, niezbędna ręka.',
      enCmp: 'Human comparison: Humans only carry a vestigial tailbone, whereas the chameleon uses its tail as a muscular fifth limb.'
    }
  };

  function renderAnatomyUI() {
    const d = ANATOMY_DATA[activeHotspot] || ANATOMY_DATA.eyes;
    document.getElementById('v2AnatBadge').textContent = L(d.plBadge, d.enBadge);
    document.getElementById('v2AnatTitle').textContent = L(d.plTitle, d.enTitle);
    document.getElementById('v2AnatDesc').textContent = L(d.plDesc, d.enDesc);
    document.getElementById('v2AnatMetric').textContent = L(d.plMetric, d.enMetric);
    document.getElementById('v2AnatCompare').textContent = L(d.plCmp, d.enCmp);
  }

  function initAnatomySection() {
    const stage = document.getElementById('v2AnatomyStage');
    document.querySelectorAll('[data-v2-layer]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-v2-layer]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        activeLayer = btn.dataset.v2Layer;
        stage?.setAttribute('data-layer', activeLayer);
        markDiscovered('anatomy');
        playSfx(activeLayer === 'uv' ? 'uv' : 'click');
      });
    });

    document.querySelectorAll('[data-v2-hotspot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeHotspot = btn.dataset.v2Hotspot;
        document.querySelectorAll('[data-v2-hotspot]').forEach((b) => {
          b.classList.toggle('active', b.dataset.v2Hotspot === activeHotspot);
        });
        renderAnatomyUI();
        markDiscovered('anatomy');
        playSfx('click');
      });
    });

    renderAnatomyUI();
  }

  /* -------------------- SECTION 4: SAFETY DECISION SIMULATOR -------------------- */
  const SCENARIOS = [
    {
      plTitle: 'Spotykasz dzikiego kameleona na asfaltowej ścieżce',
      enTitle: 'Meeting a wild chameleon crossing an asphalt road',
      plBody: 'Podczas wakacji w Grecji zauważasz kameleona pospolitego powoli przechodzącego przez wąską drogę rowerową w pełnym słońcu. Co robisz?',
      enBody: 'During a trip to southern Europe, you spot a wild Mediterranean chameleon slowly crossing a sunny bike path. What should you do?',
      opts: [
        { pl: 'Podstawiam grubszą gałązkę przed nim, aby wszedł sam i przenoszę go w bezpieczny krzew po stronie, w którą szedł.', en: 'Offer a sturdy twig ahead of it so it climbs on voluntarily, and carry it into dense shrubs on the side it was heading toward.', ok: true },
        { pl: 'Łapię go gołą dłonią za grzbiet i zabieram do hotelu na sesję zdjęciową.', en: 'Grab it directly around the ribs with bare hands and carry it back to the hotel for photos.', ok: false },
        { pl: 'Ciągnę go delikatnie za ogon z drogi.', en: 'Gently pull it off the road by its coiled tail.', ok: false }
      ],
      plOk: 'Doskonale! Przeniesienie na patyku minimalizuje stres i chroni żebra oraz stopy przed urazem. Pamiętaj też o ochronie CITES i nigdy nie zabieraj dzikich osobników!',
      enOk: 'Spot on! Letting it climb onto a twig avoids chest compression and claw injury. Wild chameleons are strictly protected and must stay in their habitat!',
      plBad: 'Błąd! Łapanie palcami za boki może złamać kruche żebra, a ciągnięcie za ogon grozi trwałym kalectwem (ogon kameleona nigdy nie odrasta).',
      enBad: 'Risky! Gripping the ribs risks fractures, and pulling the tail can cause permanent injury—remember, chameleon tails never grow back!'
    },
    {
      plTitle: 'Kameleon ciemnieje, nadyma boki i syczy z otwartym pyskiem',
      enTitle: 'A chameleon turns dark, puffs up, gapes and hisses',
      plBody: 'Gdy zbliżasz rękę do gałęzi w terrarium, zwierzę robi się ciemnoszare z pomarańczowymi pasami, spłaszcza się jak naleśnik i głośno syczy. Jaka jest prawidłowa reakcja?',
      enBody: 'As your hand approaches a branch, the chameleon turns charcoal-dark with bright bars, flattens vertically, and hisses loudly. What is it telling you?',
      opts: [
        { pl: 'Zostawiam go w spokoju i spokojnie wycofuję dłoń — to czytelny sygnał silnego strachu i ostrzeżenia.', en: 'Withdraw my hand slowly and leave it alone—this is a clear fear and stress warning.', ok: true },
        { pl: 'Podnoszę go szybkim ruchem od góry, żeby szybko się przyzwyczaił do człowieka.', en: 'Scoop it quickly from above so it gets used to handling faster.', ok: false },
        { pl: 'Stawiam obok terrarium lustro, żeby miał towarzystwo.', en: 'Place a mirror nearby so it thinks it has company.', ok: false }
      ],
      plOk: 'Bardzo słusznie! Kameleon w ten sposób mówi „zostaw mnie”. Natychmiastowe wycofanie obniża poziom kortyzolu i buduje poczucie bezpieczeństwa.',
      enOk: 'Correct! Giving it space immediately respects its visual warning and prevents chronic stress.',
      plBad: 'Zła decyzja! Zbliżanie dłoni z góry przypomina atak drapieżnego ptaka, a lustro prowokuje wyczerpujący stres terytorialny.',
      enBad: 'Avoid that! Approaching from above mimics a predatory bird, and mirrors trigger exhausting territorial panic.'
    },
    {
      plTitle: 'Odwodnienie mimo pełnej miski wody',
      enTitle: 'Dehydration despite a full water bowl',
      plBody: 'Nowy opiekun wstawił do terrarium głęboką miskę z wodą, ale kameleon w ogóle z niej nie pije i ma zapadnięte oczy. Dlaczego?',
      enBody: 'A new keeper puts a standing water bowl on the terrarium floor, yet the chameleon ignores it and shows sunken eyes. Why?',
      opts: [
        { pl: 'Kameleony piją ruchome krople rosy spływające z liści po zraszaniu lub z zakraplacza (drippera).', en: 'Most chameleons only recognize moving droplets dripping off leaves during misting or from a dripper.', ok: true },
        { pl: 'Kameleony wcale nie potrzebują pić wody.', en: 'Chameleons absorb all hydration through skin without drinking.', ok: false },
        { pl: 'Należy zanurzyć pysk gada bezpośrednio w misce.', en: 'Submerge its snout directly in the water dish.', ok: false }
      ],
      plOk: 'Świetna diagnoza! W naturze stojąca kałuża na ziemi kojarzy się kameleonowi z drapieżnikami. Spryskane liście i zakraplacz rozwiązują problem!',
      enOk: 'Exact diagnosis! Standing water rarely registers as drinkable—misting foliage and using a leaf dripper stimulates natural drinking.',
      plBad: 'Nieprawda! Przymusowe zanurzanie grozi zachłyśnięciem i szokiem, a bez kropli na liściach gad szybko ulegnie odwodnieniu.',
      enBad: 'Incorrect! Forcing a reptile into water risks aspiration, while denying droplets causes fatal dehydration.'
    },
    {
      plTitle: 'Zasady higieny po obsłudze terrarium',
      enTitle: 'Hygiene protocol after terrarium maintenance',
      plBody: 'Po sprzątnięciu gałęzi w terrarium i nakarmieniu kameleona mały bratanek chce od razu wziąć kanapkę tą samą ręką. Co trzeba zrobić?',
      enBody: 'After cleaning a chameleon’s branches and feeding crickets, a young child immediately reaches for a snack. What rule applies?',
      opts: [
        { pl: 'Natychmiast dokładnie umyć ręce ciepłą wodą z mydłem przez min. 20 sekund — gady często noszą pałeczki Salmonella.', en: 'Wash hands thoroughly with soap and warm water for 20+ seconds—reptiles commonly carry asymptomatic Salmonella.', ok: true },
        { pl: 'Wystarczy otrzepać ręce o spodnie, bo jaszczurki są zupełnie sterylne.', en: 'Just wipe hands on clothes—lizards are sterile and clean.', ok: false },
        { pl: 'Posmarować ręce kameleona płynem dezynfekcyjnym.', en: 'Apply hand sanitizer directly to the chameleon’s feet.', ok: false }
      ],
      plOk: 'Brawo! Nawet zdrowe gady naturalnie przenoszą bakterie Salmonella, więc mycie rąk po każdym kontakcie to podstawowa zasada bezpiecznej opieki.',
      enOk: 'Right! Healthy reptiles naturally harbor Salmonella, making soap-and-water handwashing essential every single time.',
      plBad: 'Błąd! Nigdy nie używaj chemii na skórę gada i nigdy nie lekceważ higieny rąk po kontakcie z terrarium.',
      enBad: 'Unsafe! Never put disinfectants on a reptile’s skin, and always wash human hands with soap after contact.'
    }
  ];

  function renderScenarioUI() {
    const sc = SCENARIOS[activeScenario] || SCENARIOS[0];
    document.getElementById('v2ScenarioTitle').textContent = L(sc.plTitle, sc.enTitle);
    document.getElementById('v2ScenarioBody').textContent = L(sc.plBody, sc.enBody);
    document.getElementById('v2SafetyProgress').textContent = L(
      `Opanowane scenariusze: ${solvedScenarios.size} / ${SCENARIOS.length}`,
      `Mastered scenarios: ${solvedScenarios.size} / ${SCENARIOS.length}`
    );

    const optContainer = document.getElementById('v2ScenarioOptions');
    const feedbackEl = document.getElementById('v2ScenarioFeedback');
    if (feedbackEl) {
      feedbackEl.classList.remove('show');
      feedbackEl.innerHTML = '';
    }

    if (optContainer) {
      optContainer.innerHTML = '';
      sc.opts.forEach((opt) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'v2-decision-opt';
        btn.textContent = L(opt.pl, opt.en);
        btn.addEventListener('click', () => {
          optContainer.querySelectorAll('.v2-decision-opt').forEach((b) => b.classList.remove('correct', 'wrong'));
          btn.classList.add(opt.ok ? 'correct' : 'wrong');
          if (feedbackEl) {
            feedbackEl.classList.add('show');
            feedbackEl.innerHTML = `<strong style="color:${opt.ok ? '#6EE7B7' : '#FDA4AF'}">${opt.ok ? L('✅ Poprawna decyzja:', '✅ Safe choice:') : L('❌ Uwaga — zagrożenie:', '❌ Caution — risk:')}</strong> ${L(opt.ok ? sc.plOk : sc.plBad, opt.ok ? sc.enOk : sc.enBad)}`;
          }
          if (opt.ok) {
            solvedScenarios.add(activeScenario);
            document.querySelectorAll('[data-v2-scenario]').forEach((tab) => {
              if (solvedScenarios.has(Number(tab.dataset.v2Scenario))) tab.classList.add('solved');
            });
            document.getElementById('v2SafetyProgress').textContent = L(
              `Opanowane scenariusze: ${solvedScenarios.size} / ${SCENARIOS.length}`,
              `Mastered scenarios: ${solvedScenarios.size} / ${SCENARIOS.length}`
            );
            markDiscovered('safety');
            playSfx('success');
          } else {
            playSfx('warn');
          }
        });
        optContainer.appendChild(btn);
      });
    }
  }

  function initSafetySection() {
    document.querySelectorAll('[data-v2-scenario]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-v2-scenario]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        activeScenario = Number(btn.dataset.v2Scenario);
        renderScenarioUI();
        playSfx('click');
      });
    });
    renderScenarioUI();
  }

  /* -------------------- SECTION 5: 3D MYTH FLIP CARDS -------------------- */
  function initMythCards() {
    document.querySelectorAll('.v2-myth-card').forEach((card) => {
      function toggle() {
        const flipped = card.classList.toggle('flipped');
        card.setAttribute('aria-pressed', flipped ? 'true' : 'false');
        markDiscovered('myths');
        playSfx('click');
      }
      card.addEventListener('click', toggle);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggle();
        }
      });
    });
  }

  /* -------------------- SECTION 6: GAME 1 — CANOPY STRIKE (10 LEVELS + ENDLESS) -------------------- */
  const CANOPY_LEVELS = [
    { pl: '1. Poranny gaj Madagaskaru', en: '1. Morning Canopy Grove', quota: 5, time: 40, predatorFreq: 0, uvCount: 0, speed: 1.0, biome: 'leaves' },
    { pl: '2. Słoneczna gałąź akacji', en: '2. Sunlit Acacia Branch', quota: 6, time: 42, predatorFreq: 14, uvCount: 0, speed: 1.15, biome: 'leaves' },
    { pl: '3. Przebudzenie w ultrafiolecie', en: '3. Ultraviolet Awakening', quota: 7, time: 45, predatorFreq: 13, uvCount: 2, speed: 1.25, biome: 'bark' },
    { pl: '4. Patrole jastrzębia i osy', en: '4. Hawk & Wasp Patrol', quota: 8, time: 45, predatorFreq: 12, uvCount: 2, speed: 1.35, biome: 'bark' },
    { pl: '5. Kwitnące korony Nosy Be', en: '5. Nosy Be Blossoms', quota: 9, time: 46, predatorFreq: 11, uvCount: 3, speed: 1.45, biome: 'flowers' },
    { pl: '6. Wiatr monsunowy w liściach', en: '6. Monsoon Leaf Surge', quota: 10, time: 48, predatorFreq: 10.5, uvCount: 3, speed: 1.55, biome: 'leaves' },
    { pl: '7. Cieniste pnącza zmierzchu', en: '7. Twilight Vine Shadow', quota: 11, time: 48, predatorFreq: 9.5, uvCount: 4, speed: 1.65, biome: 'flowers' },
    { pl: '8. Polowanie ponad przepaścią', en: '8. High Ridge Hunt', quota: 12, time: 50, predatorFreq: 9.0, uvCount: 4, speed: 1.75, biome: 'bark' },
    { pl: '9. Królestwo ćmy UV-A', en: '9. Kingdom of UV Moths', quota: 13, time: 52, predatorFreq: 8.5, uvCount: 5, speed: 1.88, biome: 'flowers' },
    { pl: '10. Wielki Finał Mistrza Koron', en: '10. Grand Canopy Finale', quota: 15, time: 55, predatorFreq: 8.0, uvCount: 6, speed: 2.0, biome: 'leaves' }
  ];

  const GAME_STORAGE_KEY = 'chameleon_v2_game_best';
  const REFLEX_STORAGE_KEY = 'chameleon_v2_reflex_best';

  let canopyState = {
    running: false,
    paused: false,
    endless: false,
    levelIdx: 0,
    quota: 5,
    caught: 0,
    timer: 40,
    score: 0,
    combo: 1,
    lives: 3,
    camo: 'leaves',
    uvTimer: 0,
    aimX: 520,
    aimY: 220,
    tongue: { active: false, tx: 0, ty: 0, prog: 0, hitDone: false },
    predator: { active: false, requiredCamo: 'leaves', countdown: 0, kind: 'hawk' },
    nextPredatorIn: 14,
    preys: [],
    popups: [],
    spawnAcc: 0,
    shake: 0,
    bestScore: Number(localStorage.getItem(GAME_STORAGE_KEY) || 0),
    overlayMode: 'intro'
  };

  function getCamoLabel(camo) {
    if (camo === 'leaves') return L('🌿 Liście', '🌿 Leaves');
    if (camo === 'bark') return L('🪵 Kora', '🪵 Bark');
    return L('🌺 Kwiaty', '🌺 Flowers');
  }

  function updateCanopyHud() {
    document.getElementById('v2CanopyLevelLbl').textContent = canopyState.endless
      ? L('Tryb ∞', 'Endless')
      : `${canopyState.levelIdx + 1}/10`;
    document.getElementById('v2CanopyQuotaVal').textContent = canopyState.endless
      ? `${canopyState.caught}`
      : `${canopyState.caught} / ${canopyState.quota}`;
    document.getElementById('v2CanopyTimerVal').textContent = `${Math.max(0, Math.ceil(canopyState.timer))}s`;
    document.getElementById('v2CanopyScoreVal').textContent = `${canopyState.score}`;
    document.getElementById('v2CanopyComboVal').textContent = `×${canopyState.combo}`;
    document.getElementById('v2CanopyLivesVal').textContent = '❤️'.repeat(Math.max(0, canopyState.lives)) || '💔';
    document.getElementById('v2CanopyCamoVal').textContent = getCamoLabel(canopyState.camo);
  }

  function refreshCanopyOverlayText() {
    const titleEl = document.getElementById('v2CanopyOverTitle');
    const descEl = document.getElementById('v2CanopyOverDesc');
    const startBtn = document.getElementById('v2CanopyStartBtn');
    const nextBtn = document.getElementById('v2CanopyNextBtn');
    const retryBtn = document.getElementById('v2CanopyRetryBtn');
    const endlessBtn = document.getElementById('v2CanopyEndlessBtn');
    const resetBtn = document.getElementById('v2CanopyResetBtn');

    if (canopyState.overlayMode === 'intro') {
      if (titleEl) titleEl.textContent = L('Canopy Strike: Łowca Koron Drzew', 'Canopy Strike: Treetop Hunter');
      if (descEl) {
        descEl.textContent = L(
          'Kliknij lub dotknij ekran, aby strzelić językiem! Używaj Impulsu UV ([U]), by odkryć ukryte ćmy, unikaj żądlących os i dopasuj skórę ([1] Liście / [2] Kora / [3] Kwiaty), kiedy pojawi się alarm drapieżnika!',
          'Click or tap anywhere on the canvas to shoot your ballistic tongue! Trigger the UV Pulse ([U]) to spot hidden UV moths, avoid stinging wasps, and match your skin ([1] Leaves / [2] Bark / [3] Flowers) when predators strike!'
        );
      }
      if (startBtn) startBtn.textContent = L('Rozpocznij Misję 1 🎯', 'Start Mission 1 🎯');
      if (endlessBtn) endlessBtn.textContent = L('∞ Tryb Nieskończony', '∞ Endless Mode');
    } else if (canopyState.overlayMode === 'paused') {
      if (titleEl) titleEl.textContent = L('Gra wstrzymana', 'Game Paused');
      if (descEl) descEl.textContent = L('Naciśnij P lub przycisk poniżej, aby wrócić do polowania.', 'Press P or click Resume to continue.');
      if (startBtn) startBtn.textContent = L('Wznów grę ▶', 'Resume ▶');
    }
    if (nextBtn) nextBtn.textContent = L('Następny poziom →', 'Next Level →');
    if (retryBtn) retryBtn.textContent = L('Powtórz poziom ↺', 'Retry Level ↺');
    if (resetBtn) resetBtn.textContent = L('Od poziomu 1', 'Restart Campaign');
  }

  function initArenaAndGames() {
    const arenaTabs = document.querySelectorAll('[data-v2-arena-tab]');
    const arenaPanes = document.querySelectorAll('.v2-arena-pane');
    arenaTabs.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.v2ArenaTab;
        arenaTabs.forEach((b) => b.classList.toggle('active', b === btn));
        arenaPanes.forEach((p) => p.classList.toggle('active', p.id === `v2ArenaPane-${key}`));
        playSfx('click');
      });
    });

    const canvas = document.getElementById('v2CanopyCanvas');
    if (!canvas) return;
    const W = 900, H = 470;
    const ctx = setupHiDpiCanvas(canvas, W, H);

    const overlay = document.getElementById('v2CanopyOverlay');
    const overIcon = document.getElementById('v2CanopyOverIcon');
    const overStars = document.getElementById('v2CanopyStars');
    const overTitle = document.getElementById('v2CanopyOverTitle');
    const overDesc = document.getElementById('v2CanopyOverDesc');
    const startBtn = document.getElementById('v2CanopyStartBtn');
    const nextBtn = document.getElementById('v2CanopyNextBtn');
    const retryBtn = document.getElementById('v2CanopyRetryBtn');
    const endlessBtn = document.getElementById('v2CanopyEndlessBtn');
    const resetBtn = document.getElementById('v2CanopyResetBtn');
    const uvBtn = document.getElementById('v2CanopyUvBtn');
    const pauseBtn = document.getElementById('v2CanopyPauseBtn');

    function setCamo(c) {
      canopyState.camo = c;
      document.querySelectorAll('[data-v2-camo]').forEach((b) => {
        b.classList.toggle('active', b.dataset.v2Camo === c);
      });
      updateCanopyHud();
      playSfx('click');
    }

    function spawnPopup(x, y, text, color) {
      canopyState.popups.push({ x, y, text, color, life: 1.0 });
    }

    function spawnPreyItem() {
      const cfg = CANOPY_LEVELS[canopyState.levelIdx] || CANOPY_LEVELS[9];
      const roll = Math.random();
      let type = 'fly';
      if (roll < 0.14 && (cfg.uvCount > 0 || canopyState.endless)) type = 'uv_moth';
      else if (roll < 0.28 && (canopyState.levelIdx >= 1 || canopyState.endless)) type = 'wasp';
      else if (roll < 0.36) type = 'scarab';
      else if (roll < 0.62) type = 'cricket';

      const fromLeft = Math.random() < 0.35;
      const spdMult = (canopyState.endless ? 1.55 : cfg.speed) * (type === 'cricket' ? 1.25 : 1);
      canopyState.preys.push({
        type,
        x: fromLeft ? 240 + Math.random() * 220 : W + 24,
        y: 65 + Math.random() * (H - 180),
        vx: (fromLeft ? 1 : -1) * (62 + Math.random() * 68) * spdMult,
        vy: (Math.random() - 0.5) * 44,
        r: type === 'uv_moth' ? 21 : 19,
        phase: Math.random() * 6.28
      });
    }

    function startLevel(idx, isEndless) {
      markDiscovered('game');
      canopyState.endless = Boolean(isEndless);
      canopyState.levelIdx = Math.max(0, Math.min(CANOPY_LEVELS.length - 1, idx));
      const cfg = CANOPY_LEVELS[canopyState.levelIdx];

      canopyState.quota = cfg.quota;
      canopyState.caught = 0;
      canopyState.timer = canopyState.endless ? 60 : cfg.time;
      if (idx === 0 || isEndless) {
        canopyState.score = 0;
        canopyState.combo = 1;
        canopyState.lives = 3;
      }
      canopyState.camo = cfg.biome;
      setCamo(cfg.biome);
      canopyState.uvTimer = 0;
      canopyState.preys = [];
      canopyState.popups = [];
      canopyState.predator = { active: false, requiredCamo: cfg.biome, countdown: 0, kind: 'hawk' };
      canopyState.nextPredatorIn = cfg.predatorFreq > 0 ? cfg.predatorFreq : 9999;
      canopyState.running = true;
      canopyState.paused = false;

      for (let i = 0; i < 4; i++) spawnPreyItem();
      overlay?.classList.add('hidden');
      updateCanopyHud();
    }

    function endLevel(won) {
      canopyState.running = false;
      if (canopyState.score > canopyState.bestScore) {
        canopyState.bestScore = canopyState.score;
        try { localStorage.setItem(GAME_STORAGE_KEY, String(canopyState.bestScore)); } catch (e) {}
      }
      overlay?.classList.remove('hidden');
      startBtn.style.display = 'none';
      endlessBtn.style.display = 'inline-flex';
      overStars.style.display = 'block';

      if (won) {
        playSfx('success');
        const stars = canopyState.lives >= 3 && canopyState.timer > 8 ? '⭐⭐⭐' : canopyState.lives >= 2 ? '⭐⭐' : '⭐';
        overIcon.textContent = '🏆🦎✨';
        overStars.textContent = stars;
        const isFinal = canopyState.levelIdx >= CANOPY_LEVELS.length - 1;
        overTitle.textContent = isFinal
          ? L('Mistrz Koron Drzew! Ukończono wszystkie 10 poziomów!', 'Grand Master of the Canopy! All 10 Levels Cleared!')
          : L(`Misja ${canopyState.levelIdx + 1} Ukończona!`, `Mission ${canopyState.levelIdx + 1} Completed!`);
        overDesc.textContent = L(
          `Złapano ${canopyState.caught} / ${canopyState.quota} celów • Wynik całkowity: ${canopyState.score} pkt.`,
          `Caught ${canopyState.caught} / ${canopyState.quota} prey • Total score: ${canopyState.score} pts.`
        );
        canopyState.overlayMode = 'won';
        nextBtn.style.display = isFinal ? 'none' : 'inline-flex';
        retryBtn.style.display = 'inline-flex';
        resetBtn.style.display = isFinal ? 'inline-flex' : 'none';
      } else {
        playSfx('fail');
        overIcon.textContent = canopyState.endless ? '🌀🦎🏆' : '⏰🦅💔';
        overStars.style.display = 'none';
        overTitle.textContent = canopyState.endless
          ? L(`Koniec Trybu Nieskończonego — Wynik: ${canopyState.score} pkt`, `Endless Mode Complete — Score: ${canopyState.score} pts`)
          : L(`Misja ${canopyState.levelIdx + 1} Nieudana`, `Mission ${canopyState.levelIdx + 1} Failed`);
        overDesc.textContent = L(
          'Wskazówka: Włączaj Impuls UV dla ukrytych ciem i zmieniaj barwę skóry [1/2/3], gdy ostrzega jastrząb lub wąż!',
          'Tip: Trigger UV Pulse for hidden moths and match your skin [1/2/3] before the predator scan finishes!'
        );
        canopyState.overlayMode = 'lost';
        nextBtn.style.display = 'none';
        retryBtn.style.display = 'inline-flex';
        resetBtn.style.display = 'inline-flex';
      }
      refreshCanopyOverlayText();
    }

    function fireCanopyTongue(tx, ty) {
      if (!canopyState.running || canopyState.paused || canopyState.tongue.active) return;
      canopyState.aimX = tx;
      canopyState.aimY = ty;
      canopyState.tongue = { active: true, tx, ty, prog: 0, hitDone: false };
      playSfx('tongue');
    }

    function activateUvPulse() {
      if (!canopyState.running || canopyState.paused) return;
      canopyState.uvTimer = 4.5;
      playSfx('uv');
      spawnPopup(180, 310, L('💜 IMPULS UV (4.5s)!', '💜 UV PULSE (4.5s)!'), '#E879F9');
    }

    function togglePause() {
      if (!canopyState.running) return;
      canopyState.paused = !canopyState.paused;
      if (canopyState.paused) {
        canopyState.overlayMode = 'paused';
        overlay?.classList.remove('hidden');
        startBtn.style.display = 'inline-flex';
        nextBtn.style.display = 'none';
        retryBtn.style.display = 'inline-flex';
        endlessBtn.style.display = 'none';
        overStars.style.display = 'none';
        refreshCanopyOverlayText();
      } else {
        overlay?.classList.add('hidden');
      }
    }

    canvas.addEventListener('pointermove', (e) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width) return;
      canopyState.aimX = ((e.clientX - rect.left) / rect.width) * W;
      canopyState.aimY = ((e.clientY - rect.top) / rect.height) * H;
    });

    canvas.addEventListener('pointerdown', (e) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width) return;
      const x = ((e.clientX - rect.left) / rect.width) * W;
      const y = ((e.clientY - rect.top) / rect.height) * H;
      fireCanopyTongue(x, y);
    });

    document.querySelectorAll('[data-v2-camo]').forEach((b) => {
      b.addEventListener('click', () => setCamo(b.dataset.v2Camo));
    });
    uvBtn?.addEventListener('click', activateUvPulse);
    pauseBtn?.addEventListener('click', togglePause);

    startBtn?.addEventListener('click', () => {
      if (canopyState.paused) togglePause();
      else startLevel(0, false);
    });
    nextBtn?.addEventListener('click', () => startLevel(canopyState.levelIdx + 1, false));
    retryBtn?.addEventListener('click', () => startLevel(canopyState.levelIdx, canopyState.endless));
    endlessBtn?.addEventListener('click', () => startLevel(0, true));
    resetBtn?.addEventListener('click', () => startLevel(0, false));

    document.addEventListener('keydown', (e) => {
      const paneActive = document.getElementById('v2ArenaPane-canopy')?.classList.contains('active');
      if (!paneActive || !canopyState.running) return;
      if (e.key === '1') setCamo('leaves');
      else if (e.key === '2') setCamo('bark');
      else if (e.key === '3') setCamo('flowers');
      else if (e.key.toLowerCase() === 'u') activateUvPulse();
      else if (e.key.toLowerCase() === 'p') togglePause();
      else if (e.code === 'Space') {
        e.preventDefault();
        fireCanopyTongue(canopyState.aimX, canopyState.aimY);
      }
    });

    let lastFrame = performance.now();
    let canopyVisible = true;
    const arenaSec = document.getElementById('gry');
    if (arenaSec && 'IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        canopyVisible = entries[0].isIntersecting;
      }, { threshold: 0.05 }).observe(arenaSec);
    }

    function gameLoop(now) {
      const dt = Math.min(0.05, (now - lastFrame) / 1000);
      lastFrame = now;

      if (canopyVisible) {
        updateCanopyPhysics(dt);
        drawCanopyFrame();
      }
      requestAnimationFrame(gameLoop);
    }

    function updateCanopyPhysics(dt) {
      if (!canopyState.running || canopyState.paused) return;

      canopyState.timer -= dt;
      if (canopyState.uvTimer > 0) canopyState.uvTimer = Math.max(0, canopyState.uvTimer - dt);
      if (canopyState.shake > 0) canopyState.shake = Math.max(0, canopyState.shake - dt * 18);

      if (canopyState.timer <= 0 || canopyState.lives <= 0) {
        if (canopyState.endless && canopyState.lives > 0) {
          endLevel(true);
        } else {
          endLevel(false);
        }
        return;
      }

      // Spawn prey
      canopyState.spawnAcc += dt;
      if (canopyState.spawnAcc > 0.95 && canopyState.preys.length < 7) {
        canopyState.spawnAcc = 0;
        spawnPreyItem();
      }

      // Move prey
      for (let i = canopyState.preys.length - 1; i >= 0; i--) {
        const pr = canopyState.preys[i];
        pr.phase += dt * 4;
        pr.x += pr.vx * dt;
        pr.y += (pr.vy + Math.sin(pr.phase) * 35) * dt;
        if (pr.y < 55) pr.vy = Math.abs(pr.vy) + 18;
        if (pr.y > H - 105) pr.vy = -Math.abs(pr.vy) - 18;
        if (pr.x < 170 || pr.x > W + 40) canopyState.preys.splice(i, 1);
      }

      // Predator stealth trigger
      const cfg = CANOPY_LEVELS[canopyState.levelIdx] || CANOPY_LEVELS[9];
      if (!canopyState.predator.active && (cfg.predatorFreq > 0 || canopyState.endless)) {
        canopyState.nextPredatorIn -= dt;
        if (canopyState.nextPredatorIn <= 0) {
          const biomes = ['leaves', 'bark', 'flowers'];
          const req = biomes[Math.floor(Math.random() * biomes.length)];
          canopyState.predator = {
            active: true,
            requiredCamo: req,
            countdown: 3.4,
            kind: req === 'bark' ? 'snake' : 'hawk'
          };
          playSfx('warn');
        }
      } else if (canopyState.predator.active) {
        canopyState.predator.countdown -= dt;
        if (canopyState.predator.countdown <= 0) {
          if (canopyState.camo === canopyState.predator.requiredCamo) {
            canopyState.score += 120;
            spawnPopup(160, 290, L('🛡️ KAMUFLAŻ +120!', '🛡️ STEALTH +120!'), '#6EE7B7');
            playSfx('success');
          } else {
            canopyState.lives -= 1;
            canopyState.combo = 1;
            canopyState.shake = 7;
            spawnPopup(160, 290, L('💥 WYKRYTY! -1 ❤️', '💥 SPOTTED! -1 ❤️'), '#F43F5E');
            playSfx('fail');
          }
          canopyState.predator.active = false;
          canopyState.nextPredatorIn = Math.max(7.5, (cfg.predatorFreq || 10) - Math.random() * 1.5);
          updateCanopyHud();
        }
      }

      // Tongue projectile
      if (canopyState.tongue.active) {
        canopyState.tongue.prog += dt * 4.4;
        if (canopyState.tongue.prog >= 0.45 && !canopyState.tongue.hitDone) {
          canopyState.tongue.hitDone = true;
          const tx = canopyState.tongue.tx, ty = canopyState.tongue.ty;
          for (let i = canopyState.preys.length - 1; i >= 0; i--) {
            const pr = canopyState.preys[i];
            if (Math.hypot(pr.x - tx, pr.y - ty) <= pr.r + 22) {
              // Check UV moth visibility requirement
              if (pr.type === 'uv_moth' && canopyState.uvTimer <= 0) {
                continue;
              }
              if (pr.type === 'wasp') {
                canopyState.lives -= 1;
                canopyState.combo = 1;
                canopyState.shake = 8;
                spawnPopup(pr.x, pr.y, L('🐝 OSA! -1 ❤️', '🐝 WASP! -1 ❤️'), '#F43F5E');
                playSfx('fail');
              } else {
                const base = pr.type === 'uv_moth' ? 300 : pr.type === 'scarab' ? 250 : pr.type === 'cricket' ? 150 : 100;
                const pts = base * canopyState.combo;
                canopyState.score += pts;
                canopyState.combo = Math.min(6, canopyState.combo + 1);
                canopyState.caught += 1;
                if (pr.type === 'scarab') {
                  if (canopyState.lives < 3) canopyState.lives += 1;
                  canopyState.timer += 4;
                }
                spawnPopup(pr.x, pr.y, `+${pts}`, '#6EE7B7');
                playSfx('catch');
              }
              canopyState.preys.splice(i, 1);
              break;
            }
          }
          if (!canopyState.endless && canopyState.caught >= canopyState.quota) {
            updateCanopyHud();
            endLevel(true);
            return;
          }
        }
        if (canopyState.tongue.prog >= 1) {
          canopyState.tongue.active = false;
        }
      }

      // Popups
      for (let i = canopyState.popups.length - 1; i >= 0; i--) {
        canopyState.popups[i].y -= dt * 36;
        canopyState.popups[i].life -= dt * 1.1;
        if (canopyState.popups[i].life <= 0) canopyState.popups.splice(i, 1);
      }
      updateCanopyHud();
    }

    function drawCanopyFrame() {
      ctx.save();
      if (canopyState.shake > 0) {
        ctx.translate((Math.random() - 0.5) * canopyState.shake, (Math.random() - 0.5) * canopyState.shake);
      }
      const nowSec = performance.now() * 0.001;

      // Dynamic canopy backdrop
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      if (canopyState.uvTimer > 0) {
        grad.addColorStop(0, '#170B3B');
        grad.addColorStop(1, '#081420');
      } else {
        grad.addColorStop(0, '#09221C');
        grad.addColorStop(0.65, '#071419');
        grad.addColorStop(1, '#04080D');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Sun shafts & layered foliage canopy silhouettes
      ctx.fillStyle = canopyState.uvTimer > 0 ? 'rgba(192, 132, 252, 0.09)' : 'rgba(110, 231, 183, 0.05)';
      for (let s = 0; s < 3; s++) {
        ctx.beginPath();
        ctx.moveTo(220 + s * 240, 0);
        ctx.lineTo(310 + s * 240, 0);
        ctx.lineTo(180 + s * 240, H);
        ctx.lineTo(75 + s * 240, H);
        ctx.closePath();
        ctx.fill();
      }

      // Hanging vines & background canopy leaves
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.18)';
      ctx.lineWidth = 3;
      [620, 740, 825].forEach((vx, idx) => {
        ctx.beginPath();
        ctx.moveTo(vx, 0);
        ctx.quadraticCurveTo(vx + Math.sin(nowSec + idx) * 14, 110, vx - 6, 210 + idx * 25);
        ctx.stroke();
      });

      // Perched mossy branch at bottom-left
      drawBranchWithLeaves(ctx, -10, H - 52, 160, H - 78, 305, H - 62, {
        thickness: 24,
        barkColor: '#4E3626',
        leafAlpha: 0.85
      });

      // Detailed Player Chameleon on Branch
      const palette = canopyState.camo === 'leaves'
        ? { primary: '#10B981', secondary: '#065F46', stripe: 'rgba(56, 189, 248, 0.65)', crest: '#A3E635' }
        : canopyState.camo === 'bark'
          ? { primary: '#85583B', secondary: '#4A2E1D', stripe: 'rgba(217, 119, 6, 0.55)', crest: '#D97706' }
          : { primary: '#EC4899', secondary: '#9D174D', stripe: 'rgba(192, 132, 252, 0.72)', crest: '#F472B6' };

      const mouthX = 204, mouthY = H - 108;
      const edx = canopyState.aimX - 182;
      const edy = canopyState.aimY - (H - 122);
      drawDetailedChameleon(ctx, 116, H - 104, 0.84, {
        primary: palette.primary,
        secondary: palette.secondary,
        stripe: palette.stripe,
        crest: palette.crest,
        eyeAngle: Math.atan2(edy, edx),
        jawOpen: canopyState.tongue.active ? 1 : 0
      });

      // Ballistic Tongue render
      if (canopyState.tongue.active) {
        const ext = canopyState.tongue.prog < 0.45
          ? canopyState.tongue.prog / 0.45
          : Math.max(0, 1 - (canopyState.tongue.prog - 0.45) / 0.55);
        const curX = mouthX + (canopyState.tongue.tx - mouthX) * ext;
        const curY = mouthY + (canopyState.tongue.ty - mouthY) * ext;
        ctx.strokeStyle = '#FB7185';
        ctx.lineWidth = 7;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(mouthX, mouthY);
        ctx.lineTo(curX, curY);
        ctx.stroke();
        ctx.fillStyle = '#F43F5E';
        ctx.beginPath();
        ctx.arc(curX, curY, 9.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Detailed Custom Insect Sprites (zero generic blobs!)
      canopyState.preys.forEach((pr) => {
        drawInsectSprite(ctx, pr.type, pr.x, pr.y, nowSec, canopyState.uvTimer > 0);
      });

      // Aim Reticle (Dual-Eye Lock-On Crosshair)
      ctx.strokeStyle = canopyState.uvTimer > 0 ? '#E879F9' : '#6EE7B7';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(canopyState.aimX, canopyState.aimY, 18, 0, Math.PI * 2);
      ctx.moveTo(canopyState.aimX - 24, canopyState.aimY);
      ctx.lineTo(canopyState.aimX - 12, canopyState.aimY);
      ctx.moveTo(canopyState.aimX + 12, canopyState.aimY);
      ctx.lineTo(canopyState.aimX + 24, canopyState.aimY);
      ctx.stroke();

      // Predator Silhouette + Warning Banner
      if (canopyState.predator.active) {
        if (canopyState.predator.kind === 'hawk') {
          drawHawkSilhouette(ctx, W - 120 - (3.4 - canopyState.predator.countdown) * 55, 86, 1.0, nowSec, 'rgba(244, 63, 94, 0.72)');
        }
        ctx.fillStyle = 'rgba(244, 63, 94, 0.9)';
        ctx.fillRect(W / 2 - 230, 14, 460, 42);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '800 14px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const targetText = getCamoLabel(canopyState.predator.requiredCamo);
        ctx.fillText(
          L(
            `⚠️ ${canopyState.predator.kind === 'hawk' ? 'JASTRZĄB' : 'WĄŻ'}! Zmień skórę na: ${targetText} (${canopyState.predator.countdown.toFixed(1)}s)`,
            `⚠️ ${canopyState.predator.kind === 'hawk' ? 'HAWK' : 'SNAKE'}! Match skin: ${targetText} (${canopyState.predator.countdown.toFixed(1)}s)`
          ),
          W / 2,
          35
        );
      }

      // Popups
      canopyState.popups.forEach((pp) => {
        ctx.globalAlpha = Math.max(0, pp.life);
        ctx.fillStyle = pp.color;
        ctx.font = '800 15px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(pp.text, pp.x, pp.y);
      });
      ctx.globalAlpha = 1;
      ctx.restore();
    }

    refreshCanopyOverlayText();
    updateCanopyHud();
    requestAnimationFrame(gameLoop);
  }

  /* -------------------- GAME 2: NANOCRYSTAL REFLEX -------------------- */
  const REFLEX_PROMPTS = [
    { key: 'calm', plBadge: 'OKOLICZNOŚĆ: SPOKOJNA KORONA', enBadge: 'SCENE: CALM CANOPY', plTitle: 'Jastrząb przelatuje nad zieloną koroną figowca', enTitle: 'A hawk glides above green fig foliage', plDesc: 'Wtop się w liście — rozluźnij siatkę do spoczynku!', enDesc: 'Blend into green leaves—set resting lattice spacing!' },
    { key: 'thermo', plBadge: 'OKOLICZNOŚĆ: CHŁODNY PORANEK', enBadge: 'SCENE: CHILLY DAWN', plTitle: 'Temperatura spada do 15°C o wschodzie słońca', enTitle: 'Air temperature drops to 15°C at sunrise', plDesc: 'Musisz pochłonąć maksymalną dawkę ciepła słonecznego!', enDesc: 'Absorb maximum warmth from the morning sun!' },
    { key: 'rival', plBadge: 'OKOLICZNOŚĆ: INTRUZ NA GAŁĘZI', enBadge: 'SCENE: RIVAL INTRUDER', plTitle: 'Obcy samiec wkracza na Twoje terytorium!', enTitle: 'A rival male enters your territory!', plDesc: 'Rozszerz siatkę S-irydoforów — pokaż ostrzegawczą czerwień!', enDesc: 'Expand S-iridophore lattice for an aggressive warning!' },
    { key: 'courtship', plBadge: 'OKOLICZNOŚĆ: SALON ZALOTÓW', enBadge: 'SCENE: COURTSHIP DISPLAY', plTitle: 'Samica pojawia się w promieniach słońca i UV-A', enTitle: 'A receptive female appears in UV sunlight', plDesc: 'Zaświeć turkusowym neonem i wzorem godowym!', enDesc: 'Flash brilliant iridescent cyan and UV display!' },
    { key: 'sleep', plBadge: 'OKOLICZNOŚĆ: ŚRODEK NOCY', enBadge: 'SCENE: MIDNIGHT REST', plTitle: 'Zapadła noc i czas bezpiecznego snu na gałązce', enTitle: 'Night has fallen—time to sleep on a twig', plDesc: 'Rozluźnij chromatofory do jasnego nocnego pastelu!', enDesc: 'Relax muscles into a bright moonlit pastel hue!' }
  ];

  let reflexState = {
    running: false,
    timer: 45,
    score: 0,
    combo: 1,
    best: Number(localStorage.getItem(REFLEX_STORAGE_KEY) || 0),
    currentPromptIdx: 0,
    promptLeft: 5.5
  };

  function updateReflexUI() {
    document.getElementById('v2ReflexTimerVal').textContent = `${Math.max(0, Math.ceil(reflexState.timer))}s`;
    document.getElementById('v2ReflexScoreVal').textContent = `${reflexState.score}`;
    document.getElementById('v2ReflexComboVal').textContent = `×${reflexState.combo}`;
    document.getElementById('v2ReflexBestVal').textContent = `${reflexState.best}`;
    const bar = document.getElementById('v2ReflexBarFill');
    if (bar) bar.style.width = `${Math.max(0, Math.min(100, (reflexState.promptLeft / 5.5) * 100))}%`;

    const p = REFLEX_PROMPTS[reflexState.currentPromptIdx];
    const startBtn = document.getElementById('v2ReflexStartBtn');
    if (reflexState.running && p) {
      document.getElementById('v2ReflexScenarioBadge').textContent = L(p.plBadge, p.enBadge);
      document.getElementById('v2ReflexPromptTitle').textContent = L(p.plTitle, p.enTitle);
      document.getElementById('v2ReflexPromptDesc').textContent = L(p.plDesc, p.enDesc);
      if (startBtn) startBtn.textContent = L('🔄 Zrestartuj wyzwanie', '🔄 Restart Challenge');
    } else if (!reflexState.running) {
      if (startBtn) startBtn.textContent = L('⚡ Startuj Wyzwanie 45s', '⚡ Start 45s Challenge');
    }
  }

  function initReflexGame() {
    const startBtn = document.getElementById('v2ReflexStartBtn');
    const feedback = document.getElementById('v2ReflexFeedback');

    function nextPrompt() {
      reflexState.currentPromptIdx = Math.floor(Math.random() * REFLEX_PROMPTS.length);
      reflexState.promptLeft = Math.max(2.4, 5.5 - reflexState.combo * 0.35);
      updateReflexUI();
    }

    startBtn?.addEventListener('click', () => {
      markDiscovered('game');
      reflexState.running = true;
      reflexState.timer = 45;
      reflexState.score = 0;
      reflexState.combo = 1;
      if (feedback) feedback.textContent = '';
      nextPrompt();
      playSfx('click');
    });

    document.querySelectorAll('[data-v2-reflex-choice]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!reflexState.running) return;
        const choice = btn.dataset.v2ReflexChoice;
        const expected = REFLEX_PROMPTS[reflexState.currentPromptIdx].key;
        if (choice === expected) {
          const pts = 100 * reflexState.combo;
          reflexState.score += pts;
          reflexState.combo = Math.min(8, reflexState.combo + 1);
          if (feedback) feedback.textContent = L(`✅ Idealne przestrojenie! +${pts} pkt`, `✅ Exact crystal match! +${pts} pts`);
          playSfx('catch');
        } else {
          reflexState.combo = 1;
          if (feedback) feedback.textContent = L('❌ Nie ten mechanizm barwny! Seria zresetowana.', '❌ Wrong pigment state! Combo reset.');
          playSfx('warn');
        }
        nextPrompt();
      });
    });

    setInterval(() => {
      if (!reflexState.running) return;
      reflexState.timer -= 0.1;
      reflexState.promptLeft -= 0.1;
      if (reflexState.promptLeft <= 0) {
        reflexState.combo = 1;
        nextPrompt();
      }
      if (reflexState.timer <= 0) {
        reflexState.running = false;
        if (reflexState.score > reflexState.best) {
          reflexState.best = reflexState.score;
          try { localStorage.setItem(REFLEX_STORAGE_KEY, String(reflexState.best)); } catch (e) {}
        }
        document.getElementById('v2ReflexScenarioBadge').textContent = L('KONIEC RUNDY!', 'TIME UP!');
        document.getElementById('v2ReflexPromptTitle').textContent = L(`Twój wynik końcowy: ${reflexState.score} pkt`, `Final Score: ${reflexState.score} pts`);
        document.getElementById('v2ReflexPromptDesc').textContent = L('Chcesz pobić rekord? Naciśnij Start ponownie!', 'Ready to beat your best? Press Start again!');
        playSfx('success');
      }
      updateReflexUI();
    }, 100);

    updateReflexUI();
  }

  /* -------------------- SECTION 7: ADAPTIVE QUIZ V2 -------------------- */
  const QUIZ_DATA = [
    {
      plQ: 'W jaki sposób kameleon zmienia kolor skóry w kilkanaście sekund?',
      enQ: 'How does a chameleon change its skin color within seconds?',
      opts: [
        { pl: 'Przestraja odległości między nanokryształami guaniny w S-irydoforach, zmieniając odbijaną długość fali światła', en: 'By actively tuning spacing between guanine nanocrystals in S-iridophores to shift reflected light wavelengths', ok: true },
        { pl: 'Kopiuje dowolny wzór (np. kratkę) dzięki kamerom w skórze', en: 'By projecting any geometric pattern (like plaid) captured through skin pixels', ok: false },
        { pl: 'Wymienia stare łuski na nowe co kilkanaście minut', en: 'By shedding outer transparent scales every few minutes', ok: false }
      ],
      plExp: 'Badania biofizyczne z 2015 r. wykazały, że kluczowe jest przestrajanie kryształów guaniny metodą interferencji światła Bragga.',
      enExp: 'A landmark 2015 study proved active tuning of guanine nanocrystal lattices drives structural color change via Bragg interference.'
    },
    {
      plQ: 'Dlaczego małe kameleony (jak Rhampholeon czy Brookesia) osiągają do 260 G podczas wyrzutu języka?',
      enQ: 'Why do tiny chameleons hit up to 260 Gs during tongue projection?',
      opts: [
        { pl: 'Energia gromadzona jest w elastycznych pochewkach kolagenowych na kości gnykowej i uwalniana jak z katapulty', en: 'Elastic energy is pre-loaded into nested collagen sheaths around the hyoid bone and released like a spring catapult', ok: true },
        { pl: 'Mają mięśnie dziesięciokrotnie cięższe niż całe ciało', en: 'They have tongue muscles ten times heavier than their torso', ok: false },
        { pl: 'Używają sprężonego powietrza wypuszczanego przez nozdrza', en: 'They shoot pressurized air bursts out of their nostrils', ok: false }
      ],
      plExp: 'Mechanizm katapulty elastycznej pozwala im polować z rekordową szybkością nawet w chłodne poranki.',
      enExp: 'Elastic energy recoil gives tiny species explosive ballistic strikes even when ambient temperatures are cool.'
    },
    {
      plQ: 'Jak pracują oczy wieżyczkowe kameleona podczas namierzania owada do strzału?',
      enQ: 'How do turret eyes behave right before launching the tongue?',
      opts: [
        { pl: 'Po niezależnym skanie 360° oba oczy kierują się do przodu, tworząc celownik dwuoczny 3D z ujemną soczewką', en: 'After independent 360° scanning, both eyes lock forward into binocular 3D alignment using negative telephoto lenses', ok: true },
        { pl: 'Zamykają jedno oko na stałe podczas polowania', en: 'They permanently shut the left eyelid while feeding', ok: false },
        { pl: 'Obracają się wyłącznie raz w miesiącu', en: 'They rotate eyes only once per day at sunrise', ok: false }
      ],
      plExp: 'Niezależne skanowanie przechodzi błyskawicznie w zsynchronizowany tryb Lock-On dający precyzyjny pomiar dystansu.',
      enExp: 'Independent scanning locks smoothly forward so depth cues triangulate the insect perfectly.'
    },
    {
      plQ: 'Czy ogon kameleona potrafi odrosnąć, jeśli zostanie przerwany?',
      enQ: 'Can a chameleon regrow its tail if it gets severed?',
      opts: [
        { pl: 'Nie! Kameleony nie mają autotomii i utrata ogona jest trwała', en: 'No! Chameleons lack tail autotomy and any loss is permanent', ok: true },
        { pl: 'Tak, odrasta w ciągu dwóch tygodni jak u gekona', en: 'Yes, it fully regenerates within two weeks like a gecko', ok: false },
        { pl: 'Tak, ale tylko u samców w porze godowej', en: 'Yes, exclusively in adult males during breeding season', ok: false }
      ],
      plExp: 'Ogon służy jako piąta kończyna chwytna — dlatego nigdy nie wolno ciągnąć zwierzęcia za ogon!',
      enExp: 'The muscular prehensile tail acts as a fifth limb and never regenerates—never pull it!'
    },
    {
      plQ: 'Co odkryto w 2018 roku po oświetleniu kameleonów promieniowaniem UV-A (~365 nm)?',
      enQ: 'What did scientists discover in 2018 when illuminating chameleons with UV-A (~365 nm)?',
      opts: [
        { pl: 'Guzki kostne czaszki i kasku świecą jasnoniebieskim światłem fluorescencyjnym przez cienką skórę', en: 'Skull tubercles along the head crest glow bright cyan via bone biofluorescence through thin skin', ok: true },
        { pl: 'Kameleon staje się zupełnie przezroczysty', en: 'The entire skeleton vanishes and turns transparent', ok: false },
        { pl: 'Zwierzę natychmiast zasypia', en: 'UV-A immediately induces deep hibernation', ok: false }
      ],
      plExp: 'Ponieważ kameleony widzą zakres UV-A, biofluorescencja kości prawdopodobnie wspiera cichą komunikację między osobnikami.',
      enExp: 'Because chameleons see UV wavelengths, cyan bone fluorescence may serve as subtle intraspecific visual signaling.'
    },
    {
      plQ: 'W jaki sposób kameleon wyczuwa drgania na gałęzi i dźwięki, skoro nie ma zewnętrznych otworów usznych?',
      enQ: 'Without external ear openings or eardrums, how do chameleons detect vibrations?',
      opts: [
        { pl: 'Odbierają drgania mechaniczne i fale ok. 200–600 Hz poprzez ucho wewnętrzne, żuchwę oraz rezonans płuc', en: 'Via inner-ear bone conduction through the jaw and lung air-sacs tuned around 200–600 Hz', ok: true },
        { pl: 'Nie odbierają żadnych drgań ani dźwięków', en: 'They are strictly unable to sense any mechanical vibrations', ok: false },
        { pl: 'Używają wyłącznie języka wystawionego poza pysk', en: 'Only by trailing their tongue outside the mouth', ok: false }
      ],
      plExp: 'Chociaż brak błony bębenkowej ogranicza pasmo słyszenia w powietrzu, zmysł sejsmiczny w koronie drzew działa znakomicie.',
      enExp: 'Lack of a tympanum narrows airborne hearing, yet seismic conduction along branches stays sharp at low frequencies.'
    },
    {
      plQ: 'Jakiej wody potrzebuje większość kameleonów w terrarium, aby się napić?',
      enQ: 'How do most chameleons drink water in human care?',
      opts: [
        { pl: 'Spijają ruchome krople wody z opryskanych liści lub zakraplacza — stojącej miski często nie zauważają', en: 'They drink moving droplets off misted foliage or leaf drippers, often ignoring standing water bowls', ok: true },
        { pl: 'Piją tylko gorącą herbatę z miski', en: 'They only drink warm liquids from deep ceramic dishes', ok: false },
        { pl: 'Nie piją wody nigdy w życiu', en: 'They never consume water during adulthood', ok: false }
      ],
      plExp: 'Krople rosy z liści i własnego hełmu to naturalny wyzwalacz odruchu picia.',
      enExp: 'Visible droplets trickling across leaves trigger their natural hydration behavior.'
    },
    {
      plQ: 'Jakie zachowanie najlepiej chroni zarówno dzikiego kameleona, jak i człowieka podczas kontaktu?',
      enQ: 'Which safety rule protects both wild chameleons and humans during an encounter?',
      opts: [
        { pl: 'Pozwolić wejść na gałązkę zamiast chwytać za ciało (ochrona żeber) i zawsze myć ręce z mydłem po kontakcie (Salmonella)', en: 'Guide onto a branch without squeezing ribs, leave wild CITES reptiles undisturbed, and wash hands with soap (Salmonella)', ok: true },
        { pl: 'Trzymać w pełnym słońcu w szczelnie zamkniętym szklanym słoiku', en: 'Keep them inside an unventilated sealed glass jar in direct sunlight', ok: false },
        { pl: 'Łapać gwałtownie z góry w dwie ręce, gdy syczy', en: 'Grab rapidly from overhead with both hands if it hisses', ok: false }
      ],
      plExp: 'Szacunek dla stresu zwierzęcia, wentylacji oraz higiena po kontakcie to fundament etycznej opieki.',
      enExp: 'Respecting stress cues, gentle handling without rib pressure, and soap-and-water hygiene protect both species.'
    }
  ];

  let quizState = { idx: 0, score: 0, streak: 0, answered: false, finished: false };

  function renderQuizUI() {
    const body = document.getElementById('v2QuizDynamicBody');
    const meter = document.getElementById('v2QuizMeter');
    if (!body) return;

    if (quizState.finished) {
      if (meter) meter.style.width = '100%';
      const pct = Math.round((quizState.score / QUIZ_DATA.length) * 100);
      const rank = pct >= 88
        ? L('🏆 Mistrz Nanofotoniki i Biologii Kameleona V2', '🏆 V2 Master of Chameleon Nanophotonics & Biology')
        : pct >= 62
          ? L('🦎 Zaawansowany Badacz Koron Drzew', '🦎 Advanced Canopy Explorer')
          : L('🌿 Początkujący Obserwator Gadów', '🌿 Budding Reptile Observer');

      body.innerHTML = `
        <div style="text-align:center;padding:12px;">
          <div style="font-size:3rem;margin-bottom:8px;">🎓🦎✨</div>
          <h3 style="font-size:1.5rem;margin-bottom:6px;">${L('Certyfikat Odkrywcy V2', 'V2 Explorer Certificate')}</h3>
          <p style="font-family:var(--font-mono);color:var(--v2-accent-text);font-weight:700;margin-bottom:14px;">${rank}</p>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;max-width:560px;margin:0 auto 20px;">
            <div class="v2-metric-tile"><span class="m-lbl">${L('Wynik Quizu', 'Quiz Score')}</span><span class="m-val">${quizState.score} / ${QUIZ_DATA.length} (${pct}%)</span></div>
            <div class="v2-metric-tile"><span class="m-lbl">${L('Odkryte Moduły', 'Discovered Labs')}</span><span class="m-val">${Math.min(MILESTONE_TOTAL, discovered.size)} / ${MILESTONE_TOTAL}</span></div>
            <div class="v2-metric-tile"><span class="m-lbl">${L('Rekord Canopy Strike', 'Canopy Strike Best')}</span><span class="m-val">${canopyState.bestScore}</span></div>
          </div>
          <button type="button" class="v2-btn v2-btn-primary" id="v2QuizRestartBtn">${L('↺ Rozwiąż Quiz ponownie', '↺ Retake Quiz')}</button>
        </div>
      `;
      document.getElementById('v2QuizRestartBtn')?.addEventListener('click', () => {
        quizState = { idx: 0, score: 0, streak: 0, answered: false, finished: false };
        renderQuizUI();
      });
      return;
    }

    const q = QUIZ_DATA[quizState.idx];
    if (meter) meter.style.width = `${Math.round((quizState.idx / QUIZ_DATA.length) * 100)}%`;

    body.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;font-family:var(--font-mono);font-size:0.8rem;color:var(--text-muted);">
        <span>${L(`PYTANIE ${quizState.idx + 1} Z ${QUIZ_DATA.length}`, `QUESTION ${quizState.idx + 1} OF ${QUIZ_DATA.length}`)}</span>
        <span style="color:var(--v2-accent-text);font-weight:700;">${L(`Seria: ${quizState.streak}`, `Streak: ${quizState.streak}`)}</span>
      </div>
      <h3 style="font-size:1.2rem;margin-bottom:16px;">${L(q.plQ, q.enQ)}</h3>
      <div id="v2QuizOptsWrap"></div>
      <div id="v2QuizFeedbackBox" style="margin-top:14px;"></div>
    `;

    const wrap = document.getElementById('v2QuizOptsWrap');
    const fb = document.getElementById('v2QuizFeedbackBox');
    q.opts.forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'v2-quiz-opt';
      btn.textContent = L(opt.pl, opt.en);
      btn.addEventListener('click', () => {
        if (quizState.answered) return;
        quizState.answered = true;
        wrap.querySelectorAll('.v2-quiz-opt').forEach((b, bIdx) => {
          b.disabled = true;
          if (q.opts[bIdx].ok) b.classList.add('correct');
          else if (b === btn) b.classList.add('wrong');
        });
        if (opt.ok) {
          quizState.score += 1;
          quizState.streak += 1;
          playSfx('success');
        } else {
          quizState.streak = 0;
          playSfx('fail');
        }
        fb.innerHTML = `
          <div style="padding:14px;border-radius:14px;background:rgba(255,255,255,0.04);border:1px solid ${opt.ok ? '#10B981' : '#F43F5E'};margin-bottom:12px;">
            <strong style="color:${opt.ok ? '#6EE7B7' : '#FDA4AF'}">${opt.ok ? L('✅ Brawo!', '✅ Correct!') : L('❌ Niezupełnie.', '❌ Not quite.')}</strong>
            <span style="color:#CBD5E1;"> ${L(q.plExp, q.enExp)}</span>
          </div>
          <button type="button" class="v2-btn v2-btn-primary" id="v2QuizNextBtn">
            ${quizState.idx >= QUIZ_DATA.length - 1 ? L('Zobacz Certyfikat →', 'View Certificate →') : L('Następne pytanie →', 'Next Question →')}
          </button>
        `;
        document.getElementById('v2QuizNextBtn')?.addEventListener('click', () => {
          quizState.answered = false;
          if (quizState.idx >= QUIZ_DATA.length - 1) quizState.finished = true;
          else quizState.idx += 1;
          renderQuizUI();
        });
      });
      wrap.appendChild(btn);
    });
  }

  /* -------------------- LANGUAGE REACTIVE REFRESH -------------------- */
  function refreshAllDynamicBilingualText() {
    updateProgressUI();
    updateMoodUI();
    renderEvolutionUI();
    Object.values(labSyncFns).forEach((fn) => fn());
    renderAnatomyUI();
    renderScenarioUI();
    updateCanopyHud();
    refreshCanopyOverlayText();
    updateReflexUI();
    renderQuizUI();
  }

  /* -------------------- BOOTSTRAP -------------------- */
  document.addEventListener('DOMContentLoaded', () => {
    initTelemetryControls();
    initHeroChameleon();
    initEvolutionSection();
    initLabController();
    initAnatomySection();
    initSafetySection();
    initMythCards();
    initArenaAndGames();
    initReflexGame();
    renderQuizUI();

    document.addEventListener('languageChanged', refreshAllDynamicBilingualText);
  });
})();
