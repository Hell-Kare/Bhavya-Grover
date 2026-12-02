/* ==========================================================================
   BHAVYA GROVER // CREATIVE ARCHIVE — SHARED UI ENGINE
   Interactive Architectural Grid, Shared Navigation (FASHION | GRAPHIC |
   PHOTOGRAPHY | ABOUT | CONTACT), Toast, and Scroll-Adaptive Vinyl Player
   ========================================================================== */

(function (global) {
  'use strict';

  const SESSION_AUDIO_KEY = 'bhavya_vinyl_session_v2';

  /* ------------------------------------------------------------------------
     1. INTERACTIVE MOUSE-ILLUMINATED ARCHITECTURAL GRID
     ------------------------------------------------------------------------ */
  function initInteractiveGrid() {
    if (!document.getElementById('cyber-grid-stage')) {
      const stage = document.createElement('div');
      stage.id = 'cyber-grid-stage';
      stage.setAttribute('aria-hidden', 'true');
      stage.innerHTML = '<div class="cyber-grid-base"></div><div id="cyber-grid-glow" class="cyber-grid-glow"></div>';
      document.body.prepend(stage);
    }

    const glow = document.getElementById('cyber-grid-glow');
    if (!glow) return;

    const prefersReduced = global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isTouch = global.matchMedia('(hover: none)').matches;
    if (prefersReduced || isTouch) return;

    let rafId = null;
    let mx = -999;
    let my = -999;

    function updatePosition() {
      rafId = null;
      glow.style.setProperty('--gx', `${mx}px`);
      glow.style.setProperty('--gy', `${my}px`);
    }

    global.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      mx = e.clientX;
      my = e.clientY;
      if (!glow.classList.contains('is-active')) {
        glow.classList.add('is-active');
      }
      if (!rafId) {
        rafId = global.requestAnimationFrame(updatePosition);
      }
    }, { passive: true });

    document.addEventListener('pointerleave', () => {
      glow.classList.remove('is-active');
    });
  }

  /* ------------------------------------------------------------------------
     2. DESIGN TOKENS & SEO META SYNC
     ------------------------------------------------------------------------ */
  function applyDesignSettings(state) {
    if (!state || !state.settings) return;
    const { accentColor, siteTitle, seoDescription } = state.settings;
    if (accentColor) {
      document.documentElement.style.setProperty('--accent-color', accentColor);
    }
    if (siteTitle && !global.location.pathname.endsWith('gallery.html') && !global.location.pathname.endsWith('owner.html')) {
      document.title = siteTitle;
    }
    if (seoDescription) {
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) metaDesc.setAttribute('content', seoDescription);
    }
  }

  /* ------------------------------------------------------------------------
     3. TOAST FEEDBACK & DISCREET OWNER SHORTCUT
     ------------------------------------------------------------------------ */
  function ensureToastElement() {
    if (document.getElementById('cyber-toast')) return;
    const toast = document.createElement('div');
    toast.id = 'cyber-toast';
    toast.className = 'fixed bottom-6 left-6 z-[90] bg-white text-black font-mono-tech text-xs px-4 py-3 border border-white clip-chamfer shadow-2xl transition-all duration-300 translate-y-20 opacity-0 pointer-events-none flex items-center gap-3';
    toast.innerHTML = '<span class="w-2 h-2 bg-black rounded-full"></span><span id="cyber-toast-msg">UPDATED</span>';
    document.body.appendChild(toast);
  }

  function showToast(msg) {
    ensureToastElement();
    const toast = document.getElementById('cyber-toast');
    const txt = document.getElementById('cyber-toast-msg');
    if (!toast || !txt) return;
    txt.textContent = msg;
    toast.classList.remove('translate-y-20', 'opacity-0', 'pointer-events-none');
    clearTimeout(global._cyberToastTimer);
    global._cyberToastTimer = setTimeout(() => {
      toast.classList.add('translate-y-20', 'opacity-0', 'pointer-events-none');
    }, 2800);
  }

  function initDiscreetOwnerAccess() {
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'e') {
        e.preventDefault();
        global.location.href = 'owner.html';
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. SHARED NAVIGATION: FASHION | GRAPHIC | PHOTOGRAPHY | ABOUT | CONTACT
     ------------------------------------------------------------------------ */
  function setActiveNavSection(sectionKey) {
    document.querySelectorAll('[data-nav-sec]').forEach((el) => {
      const match = el.getAttribute('data-nav-sec') === sectionKey;
      el.classList.toggle('text-white', match);
      el.classList.toggle('underline', match);
      el.classList.toggle('underline-offset-4', match);
      el.classList.toggle('text-[#a0a0a0]', !match);
    });
  }

  async function renderSharedNavigation(state, activePage = 'home', onSectionNavigate = null) {
    const mount = document.getElementById('shared-nav-mount');
    if (!mount) return;

    const contact = (state && state.contact) || {};
    const cvUrl = await global.ArchiveStore.resolveMediaUrl(contact.cvUrl || 'https://canva.link/c3rvrtgjmzyql6q');
    const musicEnabled = !state.music || state.music.enabled !== false;
    const isPreview = global.ArchiveStore.isPreviewMode();
    const previewSuffix = isPreview ? '?preview=draft' : '';
    const homeBase = `index.html${previewSuffix}`;

    const navItems = [
      { key: 'fashion', label: 'FASHION', href: activePage === 'home' ? '#work' : `${homeBase}#fashion` },
      { key: 'graphic', label: 'GRAPHIC', href: activePage === 'home' ? '#work' : `${homeBase}#graphic` },
      { key: 'photography', label: 'PHOTOGRAPHY', href: activePage === 'home' ? '#photography' : `gallery.html${previewSuffix}` },
      { key: 'about', label: 'ABOUT', href: activePage === 'home' ? '#about' : `${homeBase}#about` },
      { key: 'contact', label: 'CONTACT', href: activePage === 'home' ? '#contact' : `${homeBase}#contact` }
    ];

    const desktopLinks = navItems
      .map((item) => `<a href="${item.href}" data-nav-sec="${item.key}" class="${activePage === 'gallery' && item.key === 'photography' ? 'text-white underline underline-offset-4' : 'text-[#a0a0a0] hover:text-white'} transition-colors no-underline">${item.label}</a>`)
      .join('<span class="text-[#333] select-none" aria-hidden="true">|</span>');

    const mobileLinks = navItems
      .map((item) => `<a href="${item.href}" data-nav-sec="${item.key}" class="mobile-nav-item block py-2 border-b border-[#1e1e1e] text-[#b5b5b5] hover:text-white no-underline">${item.label}</a>`)
      .join('');

    mount.innerHTML = `
      ${isPreview ? `
        <div class="border-b border-amber-500/40 bg-amber-950/30 text-amber-200 font-mono-tech text-[11px] py-2 px-4 flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span class="w-2 h-2 rounded-full bg-amber-400"></span>
            <span>DRAFT PREVIEW MODE — UNPUBLISHED CHANGES VISIBLE ONLY HERE</span>
          </div>
          <a href="owner.html" class="underline hover:text-white">RETURN TO OWNER CONSOLE ↗</a>
        </div>
      ` : ''}
      <header class="sticky top-0 z-50 border-b border-[#1e1e1e] bg-[#070707]/90 backdrop-blur-md">
        <div class="cyber-container h-16 flex items-center justify-between gap-4">
          <a href="${activePage === 'home' ? '#hero' : homeBase}" data-nav-sec="home" class="flex items-center gap-2.5 text-white no-underline group flex-shrink-0">
            <span class="w-2 h-2 bg-[var(--accent-color)] rounded-full"></span>
            <span class="font-mono-tech text-xs sm:text-[13px] font-bold tracking-[0.14em] uppercase">
              BHAVYA GROVER <span class="text-[#767676] font-normal hidden sm:inline">// ARCHIVE</span>
            </span>
          </a>

          <nav class="hidden lg:flex items-center gap-4 xl:gap-6 font-mono-tech text-xs tracking-[0.11em]">
            ${desktopLinks}
          </nav>

          <div class="flex items-center gap-2.5 flex-shrink-0">
            ${musicEnabled ? `
              <button id="nav-music-btn" type="button" aria-label="Open Vinyl Music Player" class="relative w-9 h-9 border border-[#2d2d2d] bg-[#111111] hover:border-white text-white flex items-center justify-center clip-chamfer-sm transition-colors cursor-pointer">
                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
                  <circle cx="12" cy="12" r="9"></circle>
                  <circle cx="12" cy="12" r="2.2"></circle>
                </svg>
                <span id="nav-music-dot" class="hidden absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              </button>
            ` : ''}

            <button id="nav-cv-btn" type="button" class="cyber-btn cyber-btn-primary cyber-btn-sm hidden sm:inline-flex">
              <span>CV</span>
              <span>↗</span>
            </button>

            <!-- Discreet unadvertised workspace dot (Ctrl+Shift+E also works) -->
            <a href="owner.html" tabindex="-1" aria-hidden="true" class="w-2.5 h-2.5 opacity-25 hover:opacity-80 transition-opacity flex items-center justify-center ml-0.5" title="">
              <span class="w-1 h-1 bg-[#767676] rounded-full"></span>
            </a>

            <button id="mobile-nav-toggle" type="button" aria-label="Toggle Menu" class="lg:hidden w-9 h-9 border border-[#2d2d2d] bg-[#111111] text-white flex items-center justify-center clip-chamfer-sm">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M4 6h16M4 12h16M4 18h16"/></svg>
            </button>
          </div>
        </div>

        <div id="mobile-nav-drawer" class="hidden lg:hidden border-t border-[#1e1e1e] bg-[#0d0d0d] px-4 py-4 space-y-2.5 font-mono-tech text-xs">
          ${mobileLinks}
          <button id="mobile-cv-btn" type="button" class="cyber-btn cyber-btn-primary w-full mt-2">VIEW &amp; DOWNLOAD CV ↗</button>
        </div>
      </header>
    `;

    const mobileToggle = document.getElementById('mobile-nav-toggle');
    const mobileDrawer = document.getElementById('mobile-nav-drawer');
    if (mobileToggle && mobileDrawer) {
      mobileToggle.addEventListener('click', () => mobileDrawer.classList.toggle('hidden'));
    }

    const navCv = document.getElementById('nav-cv-btn');
    if (navCv) navCv.addEventListener('click', () => openCvViewer(state));
    const mobCv = document.getElementById('mobile-cv-btn');
    if (mobCv) {
      mobCv.addEventListener('click', () => {
        if (mobileDrawer) mobileDrawer.classList.add('hidden');
        openCvViewer(state);
      });
    }

    if (typeof onSectionNavigate === 'function') {
      mount.querySelectorAll('[data-nav-sec]').forEach((link) => {
        link.addEventListener('click', (e) => {
          const key = link.getAttribute('data-nav-sec');
          e.preventDefault();
          if (mobileDrawer) mobileDrawer.classList.add('hidden');
          onSectionNavigate(key);
        });
      });
    } else if (mobileDrawer) {
      mobileDrawer.querySelectorAll('.mobile-nav-item').forEach((link) => {
        link.addEventListener('click', () => mobileDrawer.classList.add('hidden'));
      });
    }
  }

  /* ------------------------------------------------------------------------
     5. SCROLL-ADAPTIVE VINYL RECORD PLAYER (3 STATES + TURNING MINI CD)
        - State 'closed': Hidden except top-header music icon
        - State 'minimised': Floating Turning CD with Play/Pause, Prev, Next & X
        - State 'expanded': Full rotating turntable + tonearm + all controls
     ------------------------------------------------------------------------ */
  const VinylPlayer = {
    state: null,
    tracks: [],
    currentIndex: 0,
    uiState: 'closed', // 'closed' | 'minimised' | 'expanded'
    userClosed: false,
    expandedAtScrollY: 0,
    isPlaying: false,
    isShuffle: false,
    isRepeat: false,
    showPlaylist: false,
    volume: 0.85,
    audio: null,

    async init(archiveState) {
      this.state = archiveState;
      const musicCfg = (archiveState && archiveState.music) || { enabled: false, tracks: [] };
      if (musicCfg.enabled === false || !musicCfg.tracks || musicCfg.tracks.length === 0) {
        return;
      }

      this.tracks = musicCfg.tracks;

      const defIdx = this.tracks.findIndex((t) => t.id === musicCfg.defaultTrackId);
      this.currentIndex = defIdx >= 0 ? defIdx : 0;

      // Restore session track, time & volume without forcing initial autoplay
      let savedTime = 0;
      let shouldResumePlay = false;
      try {
        const saved = JSON.parse(sessionStorage.getItem(SESSION_AUDIO_KEY) || 'null');
        if (saved && saved.trackId) {
          const found = this.tracks.findIndex((t) => t.id === saved.trackId);
          if (found >= 0) this.currentIndex = found;
          if (typeof saved.time === 'number') savedTime = saved.time;
          if (typeof saved.volume === 'number') this.volume = saved.volume;
          if (saved.userClosed) this.userClosed = true;
          if (saved.wasPlaying) shouldResumePlay = true;
        }
      } catch (e) {}

      this.renderWidgets();
      this.audio = document.getElementById('vinyl-audio-el');
      this.audio.volume = this.volume;

      await this.loadTrack(this.currentIndex, savedTime);
      this.bindEvents();
      this.evaluateScrollState();

      // Resume only if navigating across standalone HTML pages while already playing
      if (shouldResumePlay) {
        this.audio.play().catch(() => {});
      }
    },

    renderWidgets() {
      // 1. Expanded Vinyl Turntable
      let dock = document.getElementById('vinyl-dock');
      if (!dock) {
        dock = document.createElement('aside');
        dock.id = 'vinyl-dock';
        dock.className = 'vinyl-dock is-hidden';
        dock.setAttribute('aria-label', 'Vinyl Music Player');
        document.body.appendChild(dock);
      }

      dock.innerHTML = `
        <audio id="vinyl-audio-el" preload="metadata"></audio>
        <div class="flex items-center justify-between border-b border-[#1e1e1e] px-4 py-2.5 font-mono-tech text-[11px]">
          <div class="flex items-center gap-2">
            <span id="vinyl-status-led" class="w-1.5 h-1.5 rounded-full bg-[#767676]"></span>
            <span class="tracking-widest text-white">VINYL_DECK // 01</span>
          </div>
          <div class="flex items-center gap-1.5">
            <button id="vinyl-btn-min" type="button" title="Minimise to Turning CD" class="px-2 h-6 border border-[#2d2d2d] hover:border-white text-[#a0a0a0] hover:text-white flex items-center justify-center text-[10px]">MIN</button>
            <button id="vinyl-btn-close" type="button" title="Close Player" class="w-6 h-6 border border-[#2d2d2d] hover:border-white text-[#a0a0a0] hover:text-white flex items-center justify-center">✕</button>
          </div>
        </div>

        <div class="p-5 space-y-4">
          <div class="vinyl-stage">
            <div id="vinyl-platter" class="vinyl-platter">
              <div class="vinyl-label">
                <img id="vinyl-cover-img" src="default_cover.png" alt="Album Artwork">
              </div>
              <div class="vinyl-spindle"></div>
            </div>
            <svg id="vinyl-tonearm" class="vinyl-tonearm" viewBox="0 0 80 140" fill="none">
              <circle cx="56" cy="18" r="10" fill="#141414" stroke="#555555" stroke-width="1.5"/>
              <circle cx="56" cy="18" r="3" fill="#ffffff"/>
              <path d="M56 26 L48 92 L34 114" stroke="#d4d4d4" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
              <rect x="28" y="111" width="11" height="15" transform="rotate(28 33 118)" fill="#ffffff" stroke="#070707" stroke-width="1"/>
            </svg>
          </div>

          <div class="text-center space-y-0.5">
            <h4 id="vinyl-track-title" class="text-base font-bold text-white uppercase tracking-wide truncate">SUPERCUT</h4>
            <p id="vinyl-track-artist" class="font-mono-tech text-[11px] text-[#888] uppercase tracking-widest truncate">LORDE</p>
          </div>

          <div class="space-y-1.5">
            <input id="vinyl-progress" type="range" min="0" max="100" value="0" step="0.1" class="cyber-range" aria-label="Seek Track">
            <div class="flex items-center justify-between font-mono-tech text-[10px] text-[#767676]">
              <span id="vinyl-cur-time">00:00</span>
              <span id="vinyl-dur-time">00:00</span>
            </div>
          </div>

          <div class="flex items-center justify-between gap-2">
            <button id="vinyl-shuffle-btn" type="button" title="Shuffle" class="w-8 h-8 border border-[#2d2d2d] hover:border-white text-[#888] hover:text-white flex items-center justify-center text-xs clip-chamfer-sm">⇄</button>
            <button id="vinyl-prev-btn" type="button" title="Previous Track" class="w-8 h-8 border border-[#2d2d2d] hover:border-white text-white flex items-center justify-center text-xs clip-chamfer-sm">|◀</button>
            <button id="vinyl-play-btn" type="button" title="Play / Pause" class="cyber-btn cyber-btn-primary px-5 py-2 text-xs min-w-[84px]">PLAY</button>
            <button id="vinyl-next-btn" type="button" title="Next Track" class="w-8 h-8 border border-[#2d2d2d] hover:border-white text-white flex items-center justify-center text-xs clip-chamfer-sm">▶|</button>
            <button id="vinyl-repeat-btn" type="button" title="Repeat" class="w-8 h-8 border border-[#2d2d2d] hover:border-white text-[#888] hover:text-white flex items-center justify-center text-xs clip-chamfer-sm">↻</button>
          </div>

          <div class="flex items-center justify-between gap-3 pt-2 border-t border-[#1e1e1e]">
            <div class="flex items-center gap-2 flex-1">
              <span class="font-mono-tech text-[10px] text-[#767676]">VOL</span>
              <input id="vinyl-vol" type="range" min="0" max="1" step="0.02" value="${this.volume}" class="cyber-range" aria-label="Volume">
            </div>
            <button id="vinyl-list-toggle" type="button" class="font-mono-tech text-[10px] border border-[#2d2d2d] hover:border-white px-2.5 py-1 text-[#b5b5b5] hover:text-white clip-chamfer-sm">
              PLAYLIST [<span id="vinyl-count">${this.tracks.length}</span>]
            </button>
          </div>

          <div id="vinyl-playlist-drawer" class="hidden border-t border-[#1e1e1e] pt-3 max-h-40 overflow-y-auto space-y-1.5 font-mono-tech text-[11px]"></div>
        </div>
      `;

      // 2. Scroll-Adaptive Compact Turning CD Bar
      let mini = document.getElementById('vinyl-mini-cd');
      if (!mini) {
        mini = document.createElement('aside');
        mini.id = 'vinyl-mini-cd';
        mini.className = 'vinyl-mini-cd is-hidden';
        mini.setAttribute('aria-label', 'Compact Turning CD Player');
        document.body.appendChild(mini);
      }

      mini.innerHTML = `
        <button id="mini-cd-expand" type="button" class="vinyl-mini-disc-btn" title="Open Full Music Player">
          <div id="mini-cd-disc" class="vinyl-mini-disc">
            <div class="vinyl-mini-label">
              <img id="mini-cd-cover" src="default_cover.png" alt="CD Label">
            </div>
            <div class="vinyl-mini-spindle"></div>
          </div>
        </button>

        <div class="flex items-center gap-1 font-mono-tech text-xs">
          <button id="mini-cd-prev" type="button" title="Previous Track" class="w-7 h-7 border border-[#2d2d2d] hover:border-white text-[#ccc] hover:text-white flex items-center justify-center clip-chamfer-sm">|◀</button>
          <button id="mini-cd-play" type="button" title="Play / Pause" class="w-8 h-7 bg-white text-black font-bold hover:opacity-90 flex items-center justify-center clip-chamfer-sm">▶</button>
          <button id="mini-cd-next" type="button" title="Next Track" class="w-7 h-7 border border-[#2d2d2d] hover:border-white text-[#ccc] hover:text-white flex items-center justify-center clip-chamfer-sm">▶|</button>
          <button id="mini-cd-close" type="button" title="Close Music Player" class="w-6 h-7 text-[#767676] hover:text-white flex items-center justify-center text-[11px] ml-0.5">✕</button>
        </div>
      `;
    },

    bindEvents() {
      const navBtn = document.getElementById('nav-music-btn');
      if (navBtn) {
        navBtn.addEventListener('click', () => {
          this.userClosed = false;
          if (this.uiState === 'expanded') {
            this.setUIState('minimised');
          } else {
            this.setUIState('expanded');
          }
          this.saveSession();
        });
      }

      // Expanded Dock controls
      document.getElementById('vinyl-btn-min').addEventListener('click', () => {
        this.userClosed = false;
        this.setUIState('minimised');
        this.saveSession();
      });
      document.getElementById('vinyl-btn-close').addEventListener('click', () => {
        this.userClosed = true;
        this.setUIState('closed');
        this.saveSession();
      });
      document.getElementById('vinyl-play-btn').addEventListener('click', () => this.togglePlay());
      document.getElementById('vinyl-prev-btn').addEventListener('click', () => this.prev());
      document.getElementById('vinyl-next-btn').addEventListener('click', () => this.next());

      // Compact Turning CD controls
      document.getElementById('mini-cd-expand').addEventListener('click', () => {
        this.userClosed = false;
        this.setUIState('expanded');
        this.saveSession();
      });
      document.getElementById('mini-cd-prev').addEventListener('click', () => this.prev());
      document.getElementById('mini-cd-play').addEventListener('click', () => this.togglePlay());
      document.getElementById('mini-cd-next').addEventListener('click', () => this.next());
      document.getElementById('mini-cd-close').addEventListener('click', () => {
        this.userClosed = true;
        this.setUIState('closed');
        this.saveSession();
      });

      document.getElementById('vinyl-shuffle-btn').addEventListener('click', (e) => {
        this.isShuffle = !this.isShuffle;
        e.currentTarget.classList.toggle('bg-white', this.isShuffle);
        e.currentTarget.classList.toggle('text-black', this.isShuffle);
      });

      document.getElementById('vinyl-repeat-btn').addEventListener('click', (e) => {
        this.isRepeat = !this.isRepeat;
        e.currentTarget.classList.toggle('bg-white', this.isRepeat);
        e.currentTarget.classList.toggle('text-black', this.isRepeat);
      });

      document.getElementById('vinyl-list-toggle').addEventListener('click', () => {
        this.showPlaylist = !this.showPlaylist;
        document.getElementById('vinyl-playlist-drawer').classList.toggle('hidden', !this.showPlaylist);
      });

      document.getElementById('vinyl-progress').addEventListener('input', (e) => {
        if (this.audio.duration) {
          this.audio.currentTime = (parseFloat(e.target.value) / 100) * this.audio.duration;
        }
      });

      document.getElementById('vinyl-vol').addEventListener('input', (e) => {
        this.volume = parseFloat(e.target.value);
        this.audio.volume = this.volume;
        this.saveSession();
      });

      this.audio.addEventListener('timeupdate', () => {
        if (!this.audio.duration) return;
        const pct = (this.audio.currentTime / this.audio.duration) * 100;
        const prog = document.getElementById('vinyl-progress');
        if (prog) prog.value = pct;
        document.getElementById('vinyl-cur-time').textContent = this.fmt(this.audio.currentTime);
        document.getElementById('vinyl-dur-time').textContent = this.fmt(this.audio.duration);
        this.saveSession();
      });

      this.audio.addEventListener('loadedmetadata', () => {
        document.getElementById('vinyl-dur-time').textContent = this.fmt(this.audio.duration);
      });

      this.audio.addEventListener('play', () => {
        this.syncPlayUI(true);
        this.saveSession();
      });
      this.audio.addEventListener('pause', () => {
        this.syncPlayUI(false);
        this.saveSession();
      });
      this.audio.addEventListener('ended', () => {
        if (this.isRepeat) {
          this.audio.currentTime = 0;
          this.audio.play().catch(() => {});
        } else {
          this.next(true);
        }
      });

      global.addEventListener('scroll', () => this.evaluateScrollState(), { passive: true });
    },

    evaluateScrollState() {
      if (this.userClosed) return;
      const y = global.scrollY || 0;

      // When scrolling down past Hero (> 240px), turn into Compact Turning CD
      if (y > 240) {
        if (this.uiState === 'closed') {
          this.setUIState('minimised');
        } else if (this.uiState === 'expanded' && Math.abs(y - this.expandedAtScrollY) > 160) {
          this.setUIState('minimised');
        }
      } else if (y <= 140 && this.uiState === 'minimised' && !this.isPlaying) {
        // Return smoothly to header-only when back at very top if not actively playing
        this.setUIState('closed');
      }
    },

    setUIState(next) {
      this.uiState = next;
      if (next === 'expanded') {
        this.expandedAtScrollY = global.scrollY || 0;
      }
      const dock = document.getElementById('vinyl-dock');
      const mini = document.getElementById('vinyl-mini-cd');
      if (dock) dock.classList.toggle('is-hidden', next !== 'expanded');
      if (mini) mini.classList.toggle('is-hidden', next !== 'minimised');
    },

    async loadTrack(index, seekTime = 0) {
      if (!this.tracks.length) return;
      this.currentIndex = ((index % this.tracks.length) + this.tracks.length) % this.tracks.length;
      const t = this.tracks[this.currentIndex];

      const [audioUrl, coverUrl] = await Promise.all([
        global.ArchiveStore.resolveMediaUrl(t.audioSrc),
        t.coverSrc ? global.ArchiveStore.resolveMediaUrl(t.coverSrc) : Promise.resolve('')
      ]);

      this.audio.src = audioUrl || '';
      if (seekTime > 0) {
        this.audio.addEventListener('loadedmetadata', () => {
          try { this.audio.currentTime = Math.min(seekTime, this.audio.duration || seekTime); } catch (e) {}
        }, { once: true });
      }

      document.getElementById('vinyl-track-title').textContent = t.title || '';
      document.getElementById('vinyl-track-artist').textContent = t.artist || '';

      const coverEl = document.getElementById('vinyl-cover-img');
      if (coverUrl) {
        coverEl.src = coverUrl;
        coverEl.classList.remove('hidden');
      } else {
        coverEl.removeAttribute('src');
        coverEl.classList.add('hidden');
      }

      const miniImg = document.getElementById('mini-cd-cover');
      if (miniImg) {
        if (coverUrl) {
          miniImg.src = coverUrl;
          miniImg.classList.remove('hidden');
        } else {
          miniImg.removeAttribute('src');
          miniImg.classList.add('hidden');
        }
      }
      this.renderPlaylistDrawer();
      this.saveSession();
    },

    renderPlaylistDrawer() {
      const box = document.getElementById('vinyl-playlist-drawer');
      if (!box) return;
      box.innerHTML = '';
      this.tracks.forEach((t, i) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `w-full text-left px-2.5 py-1.5 border ${i === this.currentIndex ? 'border-white bg-[#1a1a1a] text-white' : 'border-[#1e1e1e] text-[#999] hover:text-white'} flex items-center justify-between gap-2`;
        const titleTxt = document.createElement('span');
        titleTxt.className = 'truncate';
        titleTxt.textContent = t.title ? `${i + 1}. ${t.title}` : `${i + 1}.`;
        const artistTxt = document.createElement('span');
        artistTxt.className = 'text-[10px] text-[#666] flex-shrink-0';
        artistTxt.textContent = t.artist || '';
        btn.append(titleTxt, artistTxt);
        btn.addEventListener('click', async () => {
          await this.loadTrack(i);
          this.audio.play().catch(() => {});
        });
        box.appendChild(btn);
      });
    },

    togglePlay() {
      if (!this.audio.src) return;
      if (this.audio.paused) {
        this.audio.play().catch(() => showToast('AUDIO FILE UNAVAILABLE'));
      } else {
        this.audio.pause();
      }
    },

    async prev() {
      if (this.audio.currentTime > 3) {
        this.audio.currentTime = 0;
        return;
      }
      const wasPlaying = !this.audio.paused;
      await this.loadTrack(this.currentIndex - 1);
      if (wasPlaying) this.audio.play().catch(() => {});
    },

    async next(autoContinue = false) {
      const wasPlaying = autoContinue || !this.audio.paused;
      const nextIdx = this.isShuffle
        ? Math.floor(Math.random() * this.tracks.length)
        : this.currentIndex + 1;
      await this.loadTrack(nextIdx);
      if (wasPlaying) this.audio.play().catch(() => {});
    },

    syncPlayUI(playing) {
      this.isPlaying = playing;
      const platter = document.getElementById('vinyl-platter');
      const miniDisc = document.getElementById('mini-cd-disc');
      const arm = document.getElementById('vinyl-tonearm');
      const playBtn = document.getElementById('vinyl-play-btn');
      const miniPlayBtn = document.getElementById('mini-cd-play');
      const led = document.getElementById('vinyl-status-led');
      const navDot = document.getElementById('nav-music-dot');

      if (platter) platter.classList.toggle('is-spinning', playing);
      if (miniDisc) miniDisc.classList.toggle('is-spinning', playing);
      if (arm) arm.classList.toggle('is-playing', playing);
      if (playBtn) playBtn.textContent = playing ? 'PAUSE' : 'PLAY';
      if (miniPlayBtn) miniPlayBtn.textContent = playing ? '❚❚' : '▶';
      if (led) led.className = playing ? 'w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse' : 'w-1.5 h-1.5 rounded-full bg-[#767676]';
      if (navDot) navDot.classList.toggle('hidden', !playing);
    },

    saveSession() {
      const current = this.tracks[this.currentIndex];
      if (!current) return;
      try {
        sessionStorage.setItem(SESSION_AUDIO_KEY, JSON.stringify({
          trackId: current.id,
          time: this.audio ? this.audio.currentTime : 0,
          volume: this.volume,
          userClosed: this.userClosed,
          wasPlaying: this.isPlaying
        }));
      } catch (e) {}
    },

    fmt(sec) {
      if (!isFinite(sec) || isNaN(sec)) return '00:00';
      const m = Math.floor(sec / 60);
      const s = Math.floor(sec % 60);
      return `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
    }
  };

  /* ------------------------------------------------------------------------
     6. IPOD-INSPIRED 3D COVER FLOW CAROUSEL WIDGET
        Hover scroll-wheel, mobile touch drag-scroll, click-to-zoom center
     ------------------------------------------------------------------------ */
  function createCoverFlow(mountEl, initialItems = [], options = {}) {
    let items = [...initialItems];
    let currentPos = 0;
    let targetPos = 0;
    let animId = null;
    let snapTimer = null;
    let dragging = false;
    let dragMoved = false;
    let dragStartX = 0;
    let dragStartPos = 0;
    const onExpand = typeof options.onExpand === 'function' ? options.onExpand : null;
    const isFullscreen = Boolean(options.fullscreen);

    mountEl.innerHTML = `
      <div class="coverflow-shell ${isFullscreen ? 'is-fullscreen' : ''}">
        <div class="coverflow-stage" tabindex="0" aria-label="3D Cover Flow Photography Carousel"></div>
        <div class="coverflow-meta-bar border-t border-[#1a1a1a] bg-[#080808]/95 px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="min-w-0 space-y-0.5">
            <div class="flex items-center gap-2 font-mono-tech text-[10px] text-[#767676]">
              <span data-cf-counter class="text-white font-bold">00 / 00</span>
              <span>//</span>
              <span data-cf-cat>ARCHIVE</span>
            </div>
            <h3 data-cf-title class="text-sm sm:text-base font-bold text-white uppercase tracking-tight truncate"></h3>
            <p data-cf-caption class="text-xs text-[#9e9e9e] truncate m-0"></p>
          </div>

          <div class="flex items-center gap-2 flex-shrink-0 font-mono-tech text-xs">
            <button type="button" data-cf-prev class="cyber-btn cyber-btn-sm" aria-label="Previous Photograph">←</button>
            <button type="button" data-cf-next class="cyber-btn cyber-btn-sm" aria-label="Next Photograph">→</button>
            <button type="button" data-cf-expand class="cyber-btn cyber-btn-primary cyber-btn-sm">EXPAND ↗</button>
          </div>
        </div>
      </div>
    `;

    const stage = mountEl.querySelector('.coverflow-stage');
    const counterEl = mountEl.querySelector('[data-cf-counter]');
    const catEl = mountEl.querySelector('[data-cf-cat]');
    const titleEl = mountEl.querySelector('[data-cf-title]');
    const capEl = mountEl.querySelector('[data-cf-caption]');
    const prevBtn = mountEl.querySelector('[data-cf-prev]');
    const nextBtn = mountEl.querySelector('[data-cf-next]');
    const expandBtn = mountEl.querySelector('[data-cf-expand]');

    let cardEls = [];

    function clampPos(v) {
      if (!items.length) return 0;
      return Math.max(0, Math.min(items.length - 1, v));
    }

    function updateMetaReadout() {
      if (!items.length) {
        counterEl.textContent = '00 / 00';
        catEl.textContent = 'EMPTY';
        titleEl.textContent = 'NO PHOTOGRAPHS';
        capEl.textContent = '';
        return;
      }
      const activeIdx = Math.round(clampPos(currentPos));
      const item = items[activeIdx];
      counterEl.textContent = `${String(activeIdx + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}`;
      catEl.textContent = (item.category || 'HOBBY').toUpperCase();
      titleEl.textContent = item.title || '';
      capEl.textContent = item.caption || '';
    }

    function getFallbackRatio(item) {
      const map = { portrait: 0.75, landscape: 900 / 620, square: 1, panoramic: 1100 / 520 };
      return map[item && item.aspectRatio] || 1.333;
    }

    function sizeCardToAspect(card, item, imgEl) {
      const mobile = global.innerWidth < 640;
      const maxW = isFullscreen
        ? Math.min(global.innerWidth * 0.84, 1180)
        : (mobile ? Math.min(global.innerWidth * 0.68, 250) : 300);
      const maxH = isFullscreen
        ? Math.min(global.innerHeight * 0.76, 860)
        : (mobile ? 210 : 255);

      let ratio = getFallbackRatio(item);
      if (imgEl && imgEl.naturalWidth > 0 && imgEl.naturalHeight > 0) {
        const isGenericSvgDefault = (imgEl.src || '').startsWith('data:image/svg+xml')
          && imgEl.naturalWidth === 300 && imgEl.naturalHeight === 150;
        if (!isGenericSvgDefault) {
          ratio = imgEl.naturalWidth / imgEl.naturalHeight;
        }
      }

      let w = maxW;
      let h = w / ratio;
      if (h > maxH) {
        h = maxH;
        w = h * ratio;
      }

      card.style.width = `${Math.round(w)}px`;
      card.style.height = `${Math.round(h)}px`;
      card.style.marginLeft = `${Math.round(-w / 2)}px`;
      card.style.marginTop = `${Math.round((-h / 2) - (isFullscreen ? 0 : 12))}px`;
    }

    function sizeAllCards() {
      cardEls.forEach((card, i) => {
        const imgEl = card.querySelector('.coverflow-card-inner img');
        sizeCardToAspect(card, items[i], imgEl);
      });
    }

    function layoutCards() {
      const mobile = global.innerWidth < 640;
      const centerShift = isFullscreen
        ? Math.min(global.innerWidth * 0.44, 480)
        : (mobile ? 105 : 148);
      const stackStep = isFullscreen
        ? Math.min(global.innerWidth * 0.14, 150)
        : (mobile ? 38 : 56);
      const activeRounded = Math.round(clampPos(currentPos));

      cardEls.forEach((card, i) => {
        const d = i - currentPos;
        const absD = Math.abs(d);
        const sign = d < 0 ? -1 : 1;
        const t = Math.min(1, absD);

        const tx = d === 0 ? 0 : sign * (t * centerShift + Math.max(0, absD - 1) * stackStep);
        const tz = 95 - t * 210 - Math.max(0, absD - 1) * 38;
        const ry = -sign * t * 54;
        const scale = Math.max(0.62, 1.08 - t * 0.24 - Math.max(0, absD - 1) * 0.05);
        const opacity = absD > 3.8 ? 0 : Math.max(0.24, 1 - Math.max(0, absD - 1.4) * 0.34);
        const bright = Math.max(0.42, 1 - t * 0.38);

        card.style.transform = `translate3d(${tx.toFixed(1)}px, 0px, ${tz.toFixed(1)}px) rotateY(${ry.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
        card.style.zIndex = String(100 - Math.round(absD * 10));
        card.style.opacity = opacity.toFixed(3);
        card.style.filter = `brightness(${bright.toFixed(2)})`;
        card.classList.toggle('is-center', i === activeRounded && absD < 0.35);
      });

      updateMetaReadout();
    }

    function startLoop() {
      if (animId) return;
      const step = () => {
        const diff = targetPos - currentPos;
        if (Math.abs(diff) < 0.002 && !dragging) {
          currentPos = targetPos;
          layoutCards();
          animId = null;
          return;
        }
        currentPos += diff * (dragging ? 0.38 : 0.16);
        layoutCards();
        animId = global.requestAnimationFrame(step);
      };
      animId = global.requestAnimationFrame(step);
    }

    function goTo(index) {
      targetPos = clampPos(index);
      startLoop();
    }

    function rebuildCards() {
      stage.innerHTML = '';
      cardEls = [];
      if (!items.length) {
        updateMetaReadout();
        return;
      }

      items.forEach((p, i) => {
        const card = document.createElement('div');
        card.className = 'coverflow-card';
        card.innerHTML = `
          <div class="coverflow-card-inner">
            <img src="${p._resolvedSrc}" alt="${(p.title || '').replace(/"/g, '&quot;')}" loading="lazy" />
          </div>
          <div class="coverflow-reflection" aria-hidden="true">
            <img src="${p._resolvedSrc}" alt="" />
          </div>
        `;
        const mainImg = card.querySelector('.coverflow-card-inner img');
        sizeCardToAspect(card, p, mainImg);
        mainImg.addEventListener('load', () => sizeCardToAspect(card, p, mainImg));

        card.addEventListener('click', () => {
          if (dragMoved) return;
          const activeIdx = Math.round(clampPos(targetPos));
          if (i !== activeIdx) {
            goTo(i);
          } else if (onExpand) {
            onExpand(items[i], i);
          }
        });
        stage.appendChild(card);
        cardEls.push(card);
      });

      currentPos = clampPos(currentPos);
      targetPos = clampPos(targetPos);
      layoutCards();
    }

    // Hover + Mouse Scroll Wheel across pictures
    stage.addEventListener('wheel', (e) => {
      if (!items.length) return;
      const rawDelta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(rawDelta) < 0.5) return;
      e.preventDefault();
      targetPos = clampPos(targetPos + rawDelta / 135);
      startLoop();
      clearTimeout(snapTimer);
      snapTimer = setTimeout(() => {
        targetPos = clampPos(Math.round(targetPos));
        startLoop();
      }, 130);
    }, { passive: false });

    // Mobile & Desktop Pointer / Touch Drag Directly on Pictures
    stage.addEventListener('pointerdown', (e) => {
      if (!items.length || (e.pointerType === 'mouse' && e.button !== 0)) return;
      dragging = true;
      dragMoved = false;
      dragStartX = e.clientX;
      dragStartPos = targetPos;
      stage.classList.add('is-dragging');
      clearTimeout(snapTimer);
    });

    global.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - dragStartX;
      if (Math.abs(dx) > 6) dragMoved = true;
      const pxPerCard = isFullscreen
        ? (global.innerWidth < 640 ? 180 : 260)
        : (global.innerWidth < 640 ? 130 : 175);
      targetPos = clampPos(dragStartPos - dx / pxPerCard);
      startLoop();
    });

    global.addEventListener('pointerup', () => {
      if (!dragging) return;
      dragging = false;
      stage.classList.remove('is-dragging');
      targetPos = clampPos(Math.round(targetPos));
      startLoop();
      setTimeout(() => { dragMoved = false; }, 40);
    });

    // Keyboard navigation when focused
    stage.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(Math.round(targetPos) - 1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); goTo(Math.round(targetPos) + 1); }
      else if (e.key === 'Enter' && onExpand && items.length) {
        const idx = Math.round(clampPos(targetPos));
        onExpand(items[idx], idx);
      }
    });

    prevBtn.addEventListener('click', () => goTo(Math.round(targetPos) - 1));
    nextBtn.addEventListener('click', () => goTo(Math.round(targetPos) + 1));
    expandBtn.addEventListener('click', () => {
      if (!items.length || !onExpand) return;
      const idx = Math.round(clampPos(targetPos));
      onExpand(items[idx], idx);
    });

    global.addEventListener('resize', () => {
      sizeAllCards();
      layoutCards();
    }, { passive: true });
    rebuildCards();

    return {
      goTo,
      setItems(nextItems) {
        items = [...nextItems];
        currentPos = 0;
        targetPos = 0;
        rebuildCards();
      }
    };
  }

  /* ------------------------------------------------------------------------
     7. BLURRED FULL-FOCUS IN-PAGE CV PDF VIEWER OVERLAY
     ------------------------------------------------------------------------ */
  function escCv(str) {
    return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function closeCvViewer() {
    const overlay = document.getElementById('cv-viewer-overlay');
    if (overlay) overlay.classList.add('hidden');
    const shell = document.querySelector('.site-content-shell');
    if (shell) shell.style.filter = '';
    const dock = document.getElementById('vinyl-dock');
    const mini = document.getElementById('vinyl-mini-cd');
    if (dock) dock.style.filter = '';
    if (mini) mini.style.filter = '';
    document.body.style.overflow = '';
  }

  async function openCvViewer(state, overrideRef = null) {
    const active = state || await global.ArchiveStore.getActiveState();
    const cvRef = overrideRef || (active.contact && active.contact.cvUrl) || (active.hero && active.hero.secondaryCtaHref) || '';
    const resolvedUrl = await global.ArchiveStore.resolveMediaUrl(cvRef);

    let rec = null;
    if (cvRef && cvRef.startsWith('idb://') && global.ArchiveStore.getMediaRecord) {
      rec = await global.ArchiveStore.getMediaRecord(cvRef);
    }

    const isDirectPdf = Boolean(
      (rec && ((rec.mimeType && rec.mimeType.includes('pdf')) || (rec.name && rec.name.toLowerCase().endsWith('.pdf')))) ||
      (cvRef && /\.pdf($|\?)/i.test(cvRef))
    );

    const fileName = (rec && rec.name) || 'BHAVYA_GROVER_CV.pdf';

    let overlay = document.getElementById('cv-viewer-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'cv-viewer-overlay';
      overlay.className = 'fixed inset-0 z-[95] bg-black/80 backdrop-blur-2xl hidden flex flex-col p-3 sm:p-6';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.setAttribute('aria-label', 'Curriculum Vitae PDF Viewer');
      document.body.appendChild(overlay);

      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeCvViewer();
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !overlay.classList.contains('hidden')) closeCvViewer();
      });
    }

    const c = (active && active.contact) || {};
    const a = (active && active.about) || {};
    const skillsList = (a.skills || []).map((s) => `<div>• ${escCv(s)}</div>`).join('');
    const projectsList = (active.projects || [])
      .filter((p) => p.status === 'published')
      .slice(0, 5)
      .map((p) => `<div><strong>${escCv(p.title)}</strong> — ${escCv(p.projectType || p.category)} (${escCv(p.year)})</div>`)
      .join('');

    overlay.innerHTML = `
      <div class="max-w-4xl w-full mx-auto mb-3 flex flex-wrap items-center justify-between gap-2 bg-[#0a0a0a]/95 border border-[#2d2d2d] px-4 py-2.5 clip-chamfer-sm font-mono-tech text-xs">
        <div class="flex items-center gap-2.5 truncate">
          <span class="w-2 h-2 rounded-full bg-emerald-400"></span>
          <span class="text-white font-bold tracking-wider truncate">CURRICULUM_VITAE // ${escCv(isDirectPdf ? fileName.toUpperCase() : 'PREVIEW')}</span>
        </div>
        <div class="flex items-center gap-2 flex-shrink-0">
          ${resolvedUrl ? `
            <a id="cv-download-action" href="${resolvedUrl}" ${isDirectPdf ? `download="${escCv(fileName)}"` : 'target="_blank" rel="noopener"'} class="cyber-btn cyber-btn-primary cyber-btn-sm">
              <span>${isDirectPdf ? 'DOWNLOAD PDF' : 'DOWNLOAD / OPEN CV'}</span>
              <span>↓</span>
            </a>
          ` : ''}
          <button id="cv-close-action" type="button" class="cyber-btn cyber-btn-sm">CLOSE [ESC] ✕</button>
        </div>
      </div>

      <div class="max-w-4xl w-full mx-auto flex-1 bg-[#121212] border border-[#3a3a3a] clip-chamfer overflow-hidden shadow-[0_30px_90px_rgba(0,0,0,0.95)] flex flex-col">
        ${isDirectPdf && resolvedUrl ? `
          <iframe src="${resolvedUrl}#toolbar=0&navpanes=0&view=FitH" title="CV PDF Document" class="w-full flex-1 bg-white border-0"></iframe>
        ` : `
          <div class="flex-1 overflow-y-auto p-4 sm:p-8 flex justify-center bg-[#141414]">
            <div class="w-full max-w-[680px] bg-[#f6f6f4] text-[#111111] shadow-2xl p-7 sm:p-10 space-y-6 h-fit">
              <div class="border-b-2 border-[#111] pb-4 flex flex-wrap justify-between items-end gap-3">
                <div>
                  <div class="font-mono-tech text-[10px] tracking-[0.2em] text-[#555]">CURRICULUM VITAE</div>
                  <h2 class="text-2xl sm:text-3xl font-bold tracking-tight uppercase mt-1">BHAVYA GROVER</h2>
                  <div class="text-xs font-semibold text-[#444] mt-0.5">${escCv((active.hero && active.hero.designation) || 'Fashion Designer / Graphic Designer')}</div>
                </div>
                <div class="font-mono-tech text-[10px] text-right text-[#444] space-y-0.5">
                  <div>${escCv(c.email || '')}</div>
                  <div>${escCv(c.whatsappDisplay || '')}</div>
                  <div>${escCv(c.behanceHandle || '')}</div>
                </div>
              </div>

              <div class="space-y-1.5">
                <div class="font-mono-tech text-[10px] font-bold tracking-widest uppercase text-[#555]">Profile</div>
                <p class="text-xs leading-relaxed text-[#222]">${escCv(a.intro || '')} ${escCv(a.philosophy || '')}</p>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div class="space-y-2">
                  <div class="font-mono-tech text-[10px] font-bold tracking-widest uppercase text-[#555] border-b border-[#ccc] pb-1">Selected Work</div>
                  <div class="text-xs space-y-1.5 text-[#222]">${projectsList}</div>
                </div>
                <div class="space-y-2">
                  <div class="font-mono-tech text-[10px] font-bold tracking-widest uppercase text-[#555] border-b border-[#ccc] pb-1">Capabilities</div>
                  <div class="text-xs space-y-1 text-[#222]">${skillsList}</div>
                </div>
              </div>

              <div class="border border-dashed border-[#bbb] bg-[#efefec] p-3 font-mono-tech text-[10px] text-[#555] text-center">
                To display your exact multi-page PDF inside this viewer, upload your CV .pdf file in Owner Mode (Tab 05 // Contact &amp; SEO), or use Download / Open CV above.
              </div>
            </div>
          </div>
        `}
      </div>
    `;

    document.getElementById('cv-close-action').addEventListener('click', closeCvViewer);

    const shell = document.querySelector('.site-content-shell');
    if (shell) shell.style.filter = 'blur(14px)';
    const dock = document.getElementById('vinyl-dock');
    const mini = document.getElementById('vinyl-mini-cd');
    if (dock) dock.style.filter = 'blur(14px)';
    if (mini) mini.style.filter = 'blur(14px)';

    overlay.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  global.CyberUI = {
    initInteractiveGrid,
    applyDesignSettings,
    renderSharedNavigation,
    setActiveNavSection,
    initDiscreetOwnerAccess,
    showToast,
    VinylPlayer,
    createCoverFlow,
    openCvViewer,
    closeCvViewer
  };
})(window);
