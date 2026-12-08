/* ============================================================
   App.js — Global Core, Scalable Animal Registry & PWA Engine
   Author: Dorian Kalinowski for "Świat zmysłami zwierząt"
   Architecture: Scalable for 20-100+ Animals
   ============================================================ */

// ---------- CENTRAL ANIMAL REGISTRY (Ready for 100+ animals) ----------
const ANIMAL_REGISTRY = [
  {
    id: 'pies',
    name: 'Pies domowy',
    latin: 'Canis lupus familiaris',
    emoji: '🐕',
    category: 'ssaki',
    url: 'pies.html',
    available: true,
    desc: '300 mln receptorów węchu, słuch do 65 kHz, widzenie dwubarwne i 10 poziomów gry tropiącej.'
  },
  {
    id: 'kot',
    name: 'Kot domowy',
    latin: 'Felis catus',
    emoji: '🐈',
    category: 'ssaki',
    url: 'kot.html',
    available: true,
    desc: 'Pionowa źrenica noktowizyjna, ultradźwięki 85 kHz, wibrysy i 10 poziomów nocnego refleksu.'
  },
  {
    id: 'dzik',
    name: 'Dzik euroazjatycki',
    latin: 'Sus scrofa',
    emoji: '🐗',
    category: 'ssaki',
    url: 'dzik.html',
    available: true,
    desc: 'Węch podziemny (tabakierka), oręż (szable i fajki) oraz 10-poziomowa gra żerowania leśnego.'
  },
  {
    id: 'wilk',
    name: 'Wilk szary',
    latin: 'Canis lupus',
    emoji: '🐺',
    category: 'ssaki',
    url: 'wilk.html',
    available: true,
    desc: 'Akustyczne wycie niosące się na 15 km, lęk przed człowiekiem i 10 poziomów misji watahy.'
  },
  {
    id: 'nietoperz',
    name: 'Nietoperz (Nocek duży)',
    latin: 'Myotis myotis / Chiroptera',
    emoji: '🦇',
    category: 'ssaki',
    url: 'nietoperz.html',
    available: true,
    desc: 'Ultradźwiękowa echolokacja do 120 kHz, widzenie uszami i 10 poziomów sonaru jaskiniowego.'
  },
  {
    id: 'zmija',
    name: 'Żmija zygzakowata',
    latin: 'Vipera berus',
    emoji: '🐍',
    category: 'gady',
    url: 'zmija.html',
    available: true,
    desc: 'Sejsmiczne wykrywanie drgań gleby, narząd Jacobsona, jad i 10-poziomowa gra skradania.'
  },
  {
    id: 'sowa',
    name: 'Sowa (Płomykówka)',
    latin: 'Tyto alba',
    emoji: '🦉',
    category: 'ptaki',
    url: 'sowa.html',
    available: true,
    desc: 'Asymetryczne uszy do triangulacji 3D, szlara twarzowa, bezszelestny lot i 10-poziomowe łowy nocne.'
  },
  {
    id: 'niedzwiedz',
    name: 'Niedźwiedź brunatny',
    latin: 'Ursus arctos',
    emoji: '🐻',
    category: 'ssaki',
    url: 'niedzwiedz.html',
    available: true,
    desc: 'Węch z 20 km (7x czulszy niż psa), sprint 50 km/h, zasady TPN i 10 poziomów szlaku bieszczadzkiego.'
  },
  {
    id: 'pszczola',
    name: 'Pszczoła miodna',
    latin: 'Apis mellifera',
    emoji: '🐝',
    category: 'owady',
    url: 'pszczola.html',
    available: true,
    desc: 'Widzenie w ultrafiolecie (UV), taniec wywijany von Frischa, ładunek +100V i 10-poziomowy zbiór nektaru.'
  },
  {
    id: 'lis',
    name: 'Lis rudy',
    latin: 'Vulpes vulpes',
    emoji: '🦊',
    category: 'ssaki',
    url: 'lis.html',
    available: true,
    desc: 'Zmysł geomagnetyczny (skok na NE z 73% sukcesu), słuch pod 1 m śniegu i 10-poziomowa gra myszkowania.'
  },
  {
    id: 'jez',
    name: 'Jeż zachodni',
    latin: 'Erinaceus europaeus',
    emoji: '🦔',
    category: 'ssaki',
    url: 'jez.html',
    available: true,
    desc: 'Odporność na jad żmii, narząd Jacobsona (samosmarowanie puszystą pianą), słuch do 45 kHz i 10-poziomowe żerowanie.'
  },
  {
    id: 'orzel',
    name: 'Orzeł przedni (i Bielik)',
    latin: 'Aquila chrysaetos / Haliaeetus albicilla',
    emoji: '🦅',
    category: 'ptaki',
    url: 'orzel.html',
    available: true,
    desc: 'Wzrok 8-krotnie ostrzejszy, dwa dołki siatkówki, widzenie UV i 10-poziomowy lot szybowcowy z chmur.'
  },
  {
    id: 'delfin',
    name: 'Delfin butlonosy',
    latin: 'Tursiops truncatus',
    emoji: '🐬',
    category: 'morskie',
    url: 'delfin.html',
    available: true,
    desc: 'Akustyczny sonar 3D (echolokacja), soczewka tłuszczowa melona, gwizdy podpisowe i 10 poziomów łowów głębinowych.'
  },
  {
    id: 'rekin',
    name: 'Żarłacz błękitny',
    latin: 'Prionace glauca / Sphyrna',
    emoji: '🦈',
    category: 'morskie',
    url: 'rekin.html',
    available: true,
    desc: 'Elektrorecepcja ampułek Lorenziniego wykrywająca nanowolty, linia boczna i 10 poziomów patrolu rafy.'
  },
  {
    id: 'osmiornica',
    name: 'Ośmiornica zwyczajna',
    latin: 'Octopus vulgaris',
    emoji: '🐙',
    category: 'morskie',
    url: 'osmiornica.html',
    available: true,
    desc: '500 mln neuronów w ramionach, kamuflaż chromatoforów w 200 ms, 3 serca i 10 poziomów szczelin skalnych.'
  },
  {
    id: 'kameleon',
    name: 'Kameleon lamparci',
    latin: 'Furcifer pardalis',
    emoji: '🦎',
    category: 'gady',
    url: 'kameleon.html',
    available: true,
    desc: 'V2 Preview: Niezależne oczy 360° z UV-A, mikroskop nanokryształów guaniny, katapulta 260 G, rentgen UV i gra Canopy Strike.'
  }
];

const CATEGORIES = [
  { id: 'all', label: 'Wszystkie', emoji: '🌍' },
  { id: 'ssaki', label: 'Ssaki', emoji: '🐾' },
  { id: 'ptaki', label: 'Ptaki', emoji: '🦅' },
  { id: 'morskie', label: 'Morskie', emoji: '🐬' },
  { id: 'gady', label: 'Gady & Płazy', emoji: '🦎' },
  { id: 'owady', label: 'Owady', emoji: '🦋' }
];

document.addEventListener('DOMContentLoaded', () => {
  initMobileNavigation();
  initAuthorModal();
  initPWAEngine();
  initCategoryFilters();
  initScrollSpy();
  initGlobalAnimalCatalog();
  initBgThemeEngine();
});

/* ============================================================
   1. MOBILE NAVIGATION & DRAWER
   ============================================================ */
function initMobileNavigation() {
  const toggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  const overlay = document.getElementById('mobileOverlay');

  if (!toggle || !navLinks) return;

  function openMenu() {
    toggle.classList.add('open');
    navLinks.classList.add('open');
    overlay?.classList.add('show');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    toggle.classList.remove('open');
    navLinks.classList.remove('open');
    overlay?.classList.remove('show');
    document.body.style.overflow = '';
  }

  toggle.addEventListener('click', () => {
    navLinks.classList.contains('open') ? closeMenu() : openMenu();
  });

  overlay?.addEventListener('click', closeMenu);

  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  // Nav Animals Dropdown
  const dropdownBtn = document.getElementById('navDropdownBtn');
  const dropdown = document.getElementById('navAnimalsDropdown');
  if (dropdownBtn && dropdown) {
    dropdownBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      dropdown.classList.toggle('open');
      dropdownBtn.setAttribute('aria-expanded', dropdown.classList.contains('open'));
    });
    document.addEventListener('click', (e) => {
      if (!dropdown.contains(e.target)) {
        dropdown.classList.remove('open');
        dropdownBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }
}

/* ============================================================
   2. AUTHOR PROFILE MODAL (Dorian Kalinowski)
   ============================================================ */
function initAuthorModal() {
  const modal = document.getElementById('authorModal');
  const triggerChip = document.getElementById('authorChip');
  const mobileTrigger = document.getElementById('mobileAuthorTrigger');
  const mobileAuthorBtn = document.getElementById('mobileAuthorBtn');
  const footerAuthorTrigger = document.getElementById('triggerAuthorModalFromFooter');
  const closeBtn = document.getElementById('closeAuthorModal');
  const confirmBtn = document.getElementById('confirmAuthorModal');

  if (!modal) return;

  function showModal() {
    modal.classList.add('show');
    document.body.style.overflow = 'hidden';
  }

  function hideModal() {
    modal.classList.remove('show');
    document.body.style.overflow = '';
  }

  triggerChip?.addEventListener('click', showModal);
  mobileTrigger?.addEventListener('click', showModal);
  mobileAuthorBtn?.addEventListener('click', showModal);
  footerAuthorTrigger?.addEventListener('click', (e) => { e.preventDefault(); showModal(); });
  closeBtn?.addEventListener('click', hideModal);
  confirmBtn?.addEventListener('click', hideModal);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) hideModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('show')) hideModal();
  });
}

/* ============================================================
   3. GLOBAL SCALABLE ANIMAL CATALOG (Ready for 100+ animals)
   ============================================================ */
function initGlobalAnimalCatalog() {
  // Ensure catalog modal exists in DOM
  let catalogModal = document.getElementById('animalCatalogModal');
  if (!catalogModal) {
    catalogModal = document.createElement('div');
    catalogModal.className = 'modal-backdrop';
    catalogModal.id = 'animalCatalogModal';
    catalogModal.innerHTML = `
      <div class="modal-card catalog-modal-card">
        <button class="modal-close-btn" id="closeCatalogModal" aria-label="Zamknij">✕</button>
        <div class="catalog-header">
          <span class="overline" style="margin-bottom: 6px;">Katalog Gatunków (Skalowalny)</span>
          <h3 style="margin-bottom: 4px;">🐾 Wybierz Zwierzę</h3>
          <p style="font-size: 0.88rem; color: var(--text-muted);">
            Odkryj percepcję świata oczami i uszami poszczególnych gatunków.
          </p>
          <div class="catalog-search-wrap">
            <span class="catalog-search-icon">🔍</span>
            <input type="search" class="catalog-search-input" id="catalogSearchInput" placeholder="Szukaj zwierzęcia (np. kot, pies, orzeł, ssaki)..." autocomplete="off">
          </div>
        </div>

        <div class="catalog-filters-scroll" id="catalogFilterPills">
          ${CATEGORIES.map(c => `
            <button class="btn-pill ${c.id === 'all' ? 'active' : ''}" data-cat="${c.id}">
              ${c.emoji} ${c.label}
            </button>
          `).join('')}
        </div>

        <div class="catalog-grid-scroll" id="catalogGridItems"></div>
      </div>
    `;
    document.body.appendChild(catalogModal);
  }

  const grid = catalogModal.querySelector('#catalogGridItems');
  const searchInput = catalogModal.querySelector('#catalogSearchInput');
  const filterPills = catalogModal.querySelectorAll('#catalogFilterPills .btn-pill');
  const closeBtn = catalogModal.querySelector('#closeCatalogModal');

  function renderCatalog(filterText = '', filterCat = 'all') {
    const isEn = window.i18n && window.i18n.currentLang === 'en';
    const query = filterText.toLowerCase().trim();
    const filtered = ANIMAL_REGISTRY.filter(a => {
      const matchCat = filterCat === 'all' || a.category === filterCat;
      const transName = isEn && window.t ? window.t(a.name) : a.name;
      const transDesc = isEn && window.t ? window.t(a.desc) : a.desc;
      const matchText = !query || 
        a.name.toLowerCase().includes(query) || 
        transName.toLowerCase().includes(query) ||
        a.latin.toLowerCase().includes(query) || 
        a.desc.toLowerCase().includes(query) ||
        transDesc.toLowerCase().includes(query);
      return matchCat && matchText;
    });

    if (!filtered.length) {
      grid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 30px; color: var(--text-dim);">
          ${isEn ? `No animals found matching "${filterText}" 🔍` : `Nie znaleziono zwierzęcia pasującego do „${filterText}” 🔍`}
        </div>
      `;
      return;
    }

    grid.innerHTML = filtered.map(a => {
      const displayName = isEn && window.t ? window.t(a.name) : a.name;
      const displayDesc = isEn && window.t ? window.t(a.desc) : a.desc;
      const isV2 = a.id === 'kameleon';
      const badgeText = isV2
        ? (isEn ? '✨ V2 Preview' : '✨ V2 Preview')
        : (a.available ? (isEn ? 'Available' : 'Dostępny') : (isEn ? 'Coming Soon' : 'Wkrótce'));
      const actionText = isV2
        ? (isEn ? 'Launch V2 Lab →' : 'Uruchom laboratorium V2 →')
        : (a.available
            ? (isEn ? 'Explore senses →' : 'Zobacz zmysły →')
            : (isEn ? 'In development' : 'W opracowaniu'));

      return `
      <${a.available ? `a href="${a.url}"` : 'div'} class="catalog-item-card ${a.available ? '' : 'locked'}"${isV2 ? ' style="border-color: rgba(16, 185, 129, 0.45); background: linear-gradient(155deg, rgba(16, 185, 129, 0.1) 0%, rgba(19, 27, 39, 0.85) 65%);"' : ''}>
        <div>
          <div class="cic-top">
            <span class="cic-emoji">${a.emoji}</span>
            <span class="card-badge ${a.available ? 'available' : 'soon'}">
              ${badgeText}
            </span>
          </div>
          <div class="cic-title">${displayName}</div>
          <div class="cic-latin">${a.latin}</div>
          <div class="cic-desc">${displayDesc}</div>
        </div>
        <span style="font-size: ${a.available ? '0.8rem' : '0.75rem'}; font-weight: ${a.available ? '700' : '400'}; color: ${isV2 ? '#6EE7B7' : (a.available ? 'var(--amber)' : 'var(--text-dim)')}; margin-top: auto;">
          ${actionText}
        </span>
      </${a.available ? 'a' : 'div'}>
    `;
    }).join('');
  }

  function openCatalog() {
    renderCatalog();
    catalogModal.classList.add('show');
    document.body.style.overflow = 'hidden';
    setTimeout(() => searchInput?.focus(), 150);
  }

  function closeCatalog() {
    catalogModal.classList.remove('show');
    document.body.style.overflow = '';
  }

  // Triggers
  document.querySelectorAll('#triggerAnimalModal, [data-open-catalog], .animal-catalog-trigger').forEach(el => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      openCatalog();
    });
  });

  closeBtn?.addEventListener('click', closeCatalog);
  catalogModal.addEventListener('click', (e) => {
    if (e.target === catalogModal) closeCatalog();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && catalogModal.classList.contains('show')) closeCatalog();
    // Hotkey: Cmd+K or Ctrl+K opens catalog
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      catalogModal.classList.contains('show') ? closeCatalog() : openCatalog();
    }
  });

  // Search filter
  searchInput?.addEventListener('input', () => {
    const activeCat = catalogModal.querySelector('#catalogFilterPills .btn-pill.active')?.dataset.cat || 'all';
    renderCatalog(searchInput.value, activeCat);
  });

  // Category filter
  filterPills.forEach(pill => {
    pill.addEventListener('click', () => {
      filterPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      renderCatalog(searchInput?.value || '', pill.dataset.cat);
    });
  });

  // Re-render catalog whenever language switches (PL <-> USA)
  document.addEventListener('languageChanged', () => {
    const activeCat = catalogModal.querySelector('#catalogFilterPills .btn-pill.active')?.dataset.cat || 'all';
    renderCatalog(searchInput?.value || '', activeCat);
  });
}

/* ============================================================
   4. PWA SERVICE WORKER & INSTALL PROMPT
   ============================================================ */
function initPWAEngine() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').then((reg) => {
        // Check for updates on load to ensure new SW activates right away
        reg.update();
      }).catch(err => {
        console.warn('SW registration fallback: ', err);
      });
    });
  }

  let deferredPrompt = null;
  const banner = document.getElementById('pwaBanner');
  const installBtn = document.getElementById('pwaInstallBtn');
  const dismissBtn = document.getElementById('pwaDismissBtn');

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    setTimeout(() => {
      if (banner && !sessionStorage.getItem('pwa_dismissed')) {
        banner.classList.add('show');
      }
    }, 2500);
  });

  installBtn?.addEventListener('click', async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      banner?.classList.remove('show');
    }
    deferredPrompt = null;
  });

  dismissBtn?.addEventListener('click', () => {
    banner?.classList.remove('show');
    sessionStorage.setItem('pwa_dismissed', 'true');
  });
}

/* ============================================================
   5. CATEGORY FILTERS (Index Hub)
   ============================================================ */
function initCategoryFilters() {
  const filterButtons = document.querySelectorAll('#catFilters .btn-pill');
  const animalCards = document.querySelectorAll('#animalsGrid .animal-hub-card');

  if (!filterButtons.length || !animalCards.length) return;

  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      filterButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const cat = btn.dataset.cat;
      animalCards.forEach(card => {
        if (cat === 'all' || card.dataset.cat === cat) {
          card.style.display = 'flex';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });
}

/* ============================================================
   6. STICKY SUBNAV SCROLL SPY
   ============================================================ */
function initScrollSpy() {
  const subnavPills = document.querySelectorAll('.subnav-pill');
  if (!subnavPills.length) return;

  const targets = [];
  subnavPills.forEach(pill => {
    const id = pill.getAttribute('href')?.replace('#', '');
    const el = document.getElementById(id);
    if (el) targets.push({ pill, el });
  });

  window.addEventListener('scroll', () => {
    const scrollPos = window.scrollY + 160;
    let found = false;

    for (let i = targets.length - 1; i >= 0; i--) {
      if (targets[i].el.offsetTop <= scrollPos) {
        subnavPills.forEach(p => p.classList.remove('active'));
        targets[i].pill.classList.add('active');
        found = true;
        break;
      }
    }

    if (!found && subnavPills[0]) {
      subnavPills.forEach(p => p.classList.remove('active'));
      subnavPills[0].classList.add('active');
    }
  }, { passive: true });
}

/* ============================================================
   7. FESTIVE / HOLIDAY THEME ENGINE (Klasyczny / Świąteczny)
   ============================================================ */
function initBgThemeEngine() {
  const THEME_KEY = 'swiat_zmyslow_bg_theme';

  // 1. Inject GPU Festive Scene once into body
  if (!document.querySelector('.festive-scene')) {
    const scene = document.createElement('div');
    scene.className = 'festive-scene';
    scene.setAttribute('aria-hidden', 'true');
    scene.innerHTML = `
      <div class="festive-lights">
        <svg class="lights-wire" viewBox="0 0 1200 38" preserveAspectRatio="none">
          <path d="M0,4 Q150,34 300,6 T600,6 T900,6 T1200,4" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="2"/>
        </svg>
        <div class="lights-bulbs">
          <span class="bulb b-red"></span><span class="bulb b-gold"></span><span class="bulb b-mint"></span><span class="bulb b-blue"></span>
          <span class="bulb b-gold"></span><span class="bulb b-red"></span><span class="bulb b-blue"></span><span class="bulb b-mint"></span>
          <span class="bulb b-red"></span><span class="bulb b-gold"></span><span class="bulb b-mint"></span><span class="bulb b-blue"></span>
        </div>
      </div>
      <div class="snowflakes">
        <span class="sf s1">❄</span><span class="sf s2">❅</span><span class="sf s3">❄</span><span class="sf s4">•</span>
        <span class="sf s5">❄</span><span class="sf s6">❆</span><span class="sf s7">•</span><span class="sf s8">❄</span>
        <span class="sf s9">❅</span><span class="sf s10">•</span><span class="sf s11">❄</span><span class="sf s12">❆</span>
        <span class="sf s13">•</span><span class="sf s14">❄</span><span class="sf s15">❅</span><span class="sf s16">•</span>
      </div>
      <svg class="festive-horizon" viewBox="0 0 1200 120" preserveAspectRatio="none">
        <path d="M0,120 L0,84 Q180,48 390,82 T820,74 T1200,80 L1200,120 Z" fill="rgba(218,236,255,0.09)"/>
        <path d="M0,120 L0,96 Q240,68 540,94 T1020,86 L1200,96 L1200,120 Z" fill="rgba(235,246,255,0.13)"/>
        <g fill="rgba(16,66,58,0.48)">
          <polygon points="75,92 92,48 109,92"/><polygon points="96,94 110,60 124,94"/>
          <polygon points="1070,94 1088,46 1106,94"/><polygon points="1102,96 1118,58 1134,96"/>
        </g>
      </svg>
    `;
    document.body.prepend(scene);
  }

  // 2. Inject Theme Switcher into Nav Links before Language Switcher
  const navLinks = document.getElementById('navLinks');
  const langSwitch = document.getElementById('langSwitch');
  let themeSwitch = document.getElementById('themeSwitch');

  if (!themeSwitch && navLinks) {
    themeSwitch = document.createElement('div');
    themeSwitch.className = 'theme-switch';
    themeSwitch.id = 'themeSwitch';
    themeSwitch.setAttribute('role', 'group');
    themeSwitch.setAttribute('aria-label', 'Wybór motywu tła');
    themeSwitch.innerHTML = `
      <button type="button" class="theme-btn active" data-theme="classic" aria-pressed="true" title="Tło klasyczne">
        <span>✨</span>
        <span class="theme-label">Klasyczny</span>
      </button>
      <button type="button" class="theme-btn" data-theme="festive" aria-pressed="false" title="Motyw świąteczny">
        <span>🎄</span>
        <span class="theme-label">Świąteczny</span>
      </button>
    `;
    if (langSwitch && langSwitch.parentElement === navLinks) {
      navLinks.insertBefore(themeSwitch, langSwitch);
    } else {
      navLinks.appendChild(themeSwitch);
    }
  }

  function applyTheme(theme) {
    const val = theme === 'festive' ? 'festive' : 'classic';
    document.body.dataset.bgTheme = val;
    try {
      localStorage.setItem(THEME_KEY, val);
    } catch (e) {}

    if (themeSwitch) {
      themeSwitch.querySelectorAll('.theme-btn').forEach(btn => {
        const isActive = btn.dataset.theme === val;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      });
    }
  }

  themeSwitch?.addEventListener('click', (e) => {
    const btn = e.target.closest('.theme-btn');
    if (!btn || !btn.dataset.theme) return;
    applyTheme(btn.dataset.theme);
  });

  let savedTheme = 'classic';
  try {
    savedTheme = localStorage.getItem(THEME_KEY) || 'classic';
  } catch (e) {}
  applyTheme(savedTheme);
}
