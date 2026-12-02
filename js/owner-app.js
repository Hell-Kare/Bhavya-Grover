/* ==========================================================================
   BHAVYA GROVER // OWNER MANAGEMENT SYSTEM CONTROLLER
   Handles draft editing, IndexedDB binary uploads, drag-and-drop reordering,
   preview/publish/cancel/restore workflows, and JSON + Media backups.
   ========================================================================== */

(function () {
  'use strict';

  let draft = null;
  let currentTab = 'hero';
  let editingProjectId = null;
  let editingPhotoId = null;
  let dragIndex = null;

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  async function resolve(ref) {
    return await ArchiveStore.resolveMediaUrl(ref);
  }

  async function persistDraft(toastMsg) {
    await ArchiveStore.saveDraft(draft);
    await refreshStatusPill();
    if (toastMsg) CyberUI.showToast(toastMsg);
  }

  async function refreshStatusPill() {
    const dirty = await ArchiveStore.hasUnpublishedChanges();
    const pill = document.getElementById('draft-status-pill');
    if (!pill) return;
    if (dirty) {
      pill.textContent = 'UNPUBLISHED DRAFT CHANGES PENDING (NOT YET LIVE)';
      pill.className = 'font-mono-tech text-[10px] text-amber-400';
    } else {
      pill.textContent = 'DRAFT SYNCED WITH PUBLISHED SITE';
      pill.className = 'font-mono-tech text-[10px] text-emerald-400';
    }
  }

  function switchTab(tab) {
    currentTab = tab;
    document.querySelectorAll('#owner-tabs-bar [data-tab]').forEach((btn) => {
      btn.classList.toggle('cyber-btn-primary', btn.getAttribute('data-tab') === tab);
    });
    renderCurrentTab();
  }

  async function renderCurrentTab() {
    const mount = document.getElementById('owner-workspace');
    if (!mount || !draft) return;

    if (currentTab === 'hero') await renderHeroTab(mount);
    else if (currentTab === 'projects') await renderProjectsTab(mount);
    else if (currentTab === 'gallery') await renderGalleryTab(mount);
    else if (currentTab === 'about') await renderAboutTab(mount);
    else if (currentTab === 'contact') await renderContactTab(mount);
    else if (currentTab === 'music') await renderMusicTab(mount);
    else if (currentTab === 'appearance') await renderAppearanceTab(mount);
  }

  /* ========================================================================
     TAB 01 // HERO EDITOR
     ======================================================================== */
  async function renderHeroTab(mount) {
    const h = draft.hero;
    const heroImg = await resolve(h.heroImageSrc);

    const cropOptions = [
      'center center', 'center top', 'center bottom', 'left center', 'right center'
    ].map((c) => `<option value="${c}" ${h.heroImageCrop === c ? 'selected' : ''}>${c.toUpperCase()}</option>`).join('');

    const labelsHtml = (h.infoLabels || []).map((lbl, idx) => `
      <div class="flex items-center gap-2">
        <input type="text" data-hero-label-idx="${idx}" value="${esc(lbl)}" class="cyber-input flex-1" />
        <button type="button" data-del-hero-label="${idx}" class="cyber-btn cyber-btn-sm border-red-500/40 text-red-400">✕</button>
      </div>
    `).join('');

    mount.innerHTML = `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form id="hero-form" class="lg:col-span-8 cyber-card p-6 space-y-5">
          <div class="flex items-center justify-between border-b border-[#1e1e1e] pb-3">
            <h2 class="text-card-title text-white">01 // HERO CONTENT &amp; CTAs</h2>
            <button type="submit" class="cyber-btn cyber-btn-primary cyber-btn-sm">SAVE TO DRAFT</button>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="tech-label block mb-1.5">HEADING LINE 1</label>
              <input id="h-line1" type="text" value="${esc(h.headingLine1)}" class="cyber-input" />
            </div>
            <div>
              <label class="tech-label block mb-1.5">HEADING LINE 2</label>
              <input id="h-line2" type="text" value="${esc(h.headingLine2)}" class="cyber-input" />
            </div>
          </div>

          <div>
            <label class="tech-label block mb-1.5">PROFESSIONAL DESIGNATION</label>
            <input id="h-designation" type="text" value="${esc(h.designation)}" class="cyber-input" />
          </div>

          <div>
            <label class="tech-label block mb-1.5">INTRODUCTORY PARAGRAPH</label>
            <textarea id="h-intro" rows="3" class="cyber-input">${esc(h.intro)}</textarea>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="tech-label block mb-1.5">PRIMARY CTA TEXT</label>
              <input id="h-cta1-text" type="text" value="${esc(h.primaryCtaText)}" class="cyber-input" />
            </div>
            <div>
              <label class="tech-label block mb-1.5">PRIMARY CTA DESTINATION</label>
              <input id="h-cta1-href" type="text" value="${esc(h.primaryCtaHref)}" class="cyber-input" />
            </div>
            <div>
              <label class="tech-label block mb-1.5">SECONDARY CTA TEXT</label>
              <input id="h-cta2-text" type="text" value="${esc(h.secondaryCtaText)}" class="cyber-input" />
            </div>
            <div>
              <label class="tech-label block mb-1.5">SECONDARY CTA DESTINATION</label>
              <input id="h-cta2-href" type="text" value="${esc(h.secondaryCtaHref)}" class="cyber-input" />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="tech-label block mb-1.5">LOCATION TEXT</label>
              <input id="h-location" type="text" value="${esc(h.location)}" class="cyber-input" />
            </div>
            <div>
              <label class="tech-label block mb-1.5">AVAILABILITY LABEL</label>
              <input id="h-avail" type="text" value="${esc(h.availability)}" class="cyber-input" />
            </div>
          </div>

          <div class="space-y-2.5 pt-2 border-t border-[#1e1e1e]">
            <div class="flex items-center justify-between">
              <label class="tech-label">BELOW-HERO INFO LABELS</label>
              <button type="button" id="btn-add-hero-label" class="cyber-btn cyber-btn-sm">+ ADD LABEL</button>
            </div>
            <div class="space-y-2">${labelsHtml}</div>
          </div>

          <div class="flex justify-end pt-2">
            <button type="submit" class="cyber-btn cyber-btn-primary">SAVE HERO DRAFT</button>
          </div>
        </form>

        <div class="lg:col-span-4 cyber-card p-6 space-y-4">
          <div class="tech-label border-b border-[#1e1e1e] pb-3">// HERO EDITORIAL PHOTOGRAPH</div>
          <div class="aspect-[4/5] bg-[#080808] border border-[#2d2d2d] overflow-hidden">
            <img src="${heroImg}" alt="Hero Preview" class="w-full h-full object-cover" style="object-position: ${esc(h.heroImageCrop || 'center center')};" />
          </div>
          <div>
            <label class="tech-label block mb-1.5">UPLOAD NEW HERO PHOTO</label>
            <input id="h-img-upload" type="file" accept="image/jpeg,image/jpg,image/png,image/webp" class="cyber-input" />
          </div>
          <div>
            <label class="tech-label block mb-1.5">IMAGE POSITION / CROP FOCUS</label>
            <select id="h-crop-select" class="cyber-input">${cropOptions}</select>
          </div>
          <button type="button" id="h-reset-img" class="cyber-btn cyber-btn-sm w-full">RESET TO PLACEHOLDER</button>
        </div>
      </div>
    `;

    document.getElementById('hero-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      h.headingLine1 = document.getElementById('h-line1').value.trim();
      h.headingLine2 = document.getElementById('h-line2').value.trim();
      h.designation = document.getElementById('h-designation').value.trim();
      h.intro = document.getElementById('h-intro').value.trim();
      h.primaryCtaText = document.getElementById('h-cta1-text').value.trim();
      h.primaryCtaHref = document.getElementById('h-cta1-href').value.trim();
      h.secondaryCtaText = document.getElementById('h-cta2-text').value.trim();
      h.secondaryCtaHref = document.getElementById('h-cta2-href').value.trim();
      h.location = document.getElementById('h-location').value.trim();
      h.availability = document.getElementById('h-avail').value.trim();
      h.infoLabels = Array.from(mount.querySelectorAll('[data-hero-label-idx]'))
        .map((inp) => inp.value.trim())
        .filter(Boolean);
      await persistDraft('HERO SAVED TO DRAFT');
    });

    document.getElementById('btn-add-hero-label').addEventListener('click', async () => {
      h.infoLabels.push('NEW INFO LABEL');
      await persistDraft('ADDED HERO LABEL');
      renderHeroTab(mount);
    });

    mount.querySelectorAll('[data-del-hero-label]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const idx = parseInt(btn.getAttribute('data-del-hero-label'), 10);
        h.infoLabels.splice(idx, 1);
        await persistDraft('REMOVED LABEL');
        renderHeroTab(mount);
      });
    });

    document.getElementById('h-img-upload').addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      h.heroImageSrc = await ArchiveStore.saveMediaFile(file, 'HERO');
      h.heroImageIsPlaceholder = false;
      await persistDraft('HERO PHOTOGRAPH UPLOADED TO DRAFT');
      renderHeroTab(mount);
    });

    document.getElementById('h-crop-select').addEventListener('change', async (e) => {
      h.heroImageCrop = e.target.value;
      await persistDraft('HERO IMAGE CROP UPDATED');
      renderHeroTab(mount);
    });

    document.getElementById('h-reset-img').addEventListener('click', async () => {
      h.heroImageSrc = ArchiveStore.makePlaceholderSvg('HERO_01', 'FASHION EDITORIAL PLACEHOLDER', 'REPLACE IN OWNER MODE // HERO MEDIA', 'portrait');
      h.heroImageIsPlaceholder = true;
      await persistDraft('HERO RESET TO PLACEHOLDER');
      renderHeroTab(mount);
    });
  }

  /* ========================================================================
     TAB 02 // PROJECTS MANAGER (UNLIMITED + DRAG REORDER + MULTI-IMAGE)
     ======================================================================== */
  async function renderProjectsTab(mount) {
    draft.projects.sort((a, b) => (a.order || 999) - (b.order || 999));

    const catsHtml = (draft.categories || []).map((cat, idx) => `
      <span class="cyber-badge gap-2">
        <span>${esc(cat)}</span>
        <button type="button" data-del-cat="${idx}" class="text-red-400 hover:text-white">✕</button>
      </span>
    `).join('');

    const rowsHtml = [];
    for (let i = 0; i < draft.projects.length; i++) {
      const p = draft.projects[i];
      const cov = await resolve(p.coverSrc);
      rowsHtml.push(`
        <div draggable="true" data-prj-idx="${i}" class="cyber-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-grab active:cursor-grabbing ${editingProjectId === p.id ? 'border-white' : ''}">
          <div class="flex items-center gap-4 min-w-0">
            <span class="font-mono-tech text-xs text-[#666] select-none" title="Drag to reorder">⋮⋮</span>
            <img src="${cov}" alt="${esc(p.title)}" class="w-16 h-12 object-cover border border-[#2d2d2d] flex-shrink-0" />
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-2 font-mono-tech text-[10px]">
                <span class="text-white font-bold">${esc(p.code)}</span>
                <span class="text-[#888]">${esc(p.category)}</span>
                <span>• ${esc(p.year)}</span>
                ${p.featured ? '<span class="bg-white text-black px-1.5 font-bold">FEATURED</span>' : ''}
                <span class="${p.status === 'published' ? 'text-emerald-400' : 'text-amber-400'} uppercase">[${esc(p.status)}]</span>
              </div>
              <div class="font-bold text-white truncate mt-0.5">${esc(p.title)}</div>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-1.5 flex-shrink-0">
            <button type="button" data-prj-move="${i},-1" class="cyber-btn cyber-btn-sm">↑</button>
            <button type="button" data-prj-move="${i},1" class="cyber-btn cyber-btn-sm">↓</button>
            <button type="button" data-prj-toggle-pub="${p.id}" class="cyber-btn cyber-btn-sm">${p.status === 'published' ? 'UNPUBLISH' : 'PUBLISH'}</button>
            <button type="button" data-prj-dup="${p.id}" class="cyber-btn cyber-btn-sm">DUPLICATE</button>
            <button type="button" data-prj-edit="${p.id}" class="cyber-btn cyber-btn-primary cyber-btn-sm">EDIT</button>
            <button type="button" data-prj-del="${p.id}" class="cyber-btn cyber-btn-sm border-red-500/40 text-red-400">✕</button>
          </div>
        </div>
      `);
    }

    const activePrj = editingProjectId ? draft.projects.find((p) => p.id === editingProjectId) : null;
    let editorHtml = '';
    if (activePrj) {
      const catOpts = (draft.categories || []).map((c) => `<option value="${esc(c)}" ${activePrj.category === c ? 'selected' : ''}>${esc(c)}</option>`).join('');
      const covUrl = await resolve(activePrj.coverSrc);
      const imgsHtml = [];
      for (let j = 0; j < (activePrj.images || []).length; j++) {
        const im = activePrj.images[j];
        const u = await resolve(im.src);
        imgsHtml.push(`
          <div class="border border-[#262626] bg-[#0a0a0a] p-3 space-y-2">
            <div class="flex items-center gap-3">
              <img src="${u}" class="w-20 h-14 object-cover border border-[#333]" />
              <input type="text" data-pimg-cap="${j}" value="${esc(im.caption)}" placeholder="Image caption..." class="cyber-input flex-1" />
            </div>
            <div class="flex items-center justify-between gap-2">
              <div class="flex gap-1.5">
                <button type="button" data-pimg-move="${j},-1" class="cyber-btn cyber-btn-sm">↑</button>
                <button type="button" data-pimg-move="${j},1" class="cyber-btn cyber-btn-sm">↓</button>
                <button type="button" data-pimg-cover="${j}" class="cyber-btn cyber-btn-sm">SET AS COVER</button>
              </div>
              <button type="button" data-pimg-del="${j}" class="cyber-btn cyber-btn-sm border-red-500/40 text-red-400">REMOVE</button>
            </div>
          </div>
        `);
      }

      editorHtml = `
        <form id="prj-editor-form" class="cyber-card border-white p-6 space-y-5">
          <div class="flex items-center justify-between border-b border-[#1e1e1e] pb-3">
            <h3 class="text-card-title text-white">EDITING // ${esc(activePrj.title)}</h3>
            <button type="button" id="btn-close-prj-edit" class="cyber-btn cyber-btn-sm">CLOSE EDITOR ✕</button>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label class="tech-label block mb-1">CODE</label>
              <input id="pe-code" type="text" value="${esc(activePrj.code)}" class="cyber-input" />
            </div>
            <div class="sm:col-span-2">
              <label class="tech-label block mb-1">PROJECT TITLE</label>
              <input id="pe-title" type="text" value="${esc(activePrj.title)}" required class="cyber-input" />
            </div>
            <div>
              <label class="tech-label block mb-1">CATEGORY</label>
              <select id="pe-cat" class="cyber-input">${catOpts}</select>
            </div>
            <div>
              <label class="tech-label block mb-1">PROJECT TYPE</label>
              <input id="pe-type" type="text" value="${esc(activePrj.projectType)}" class="cyber-input" />
            </div>
            <div>
              <label class="tech-label block mb-1">YEAR / DATE</label>
              <input id="pe-year" type="text" value="${esc(activePrj.year)}" class="cyber-input" />
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-6 font-mono-tech text-xs border-y border-[#1e1e1e] py-3">
            <label class="flex items-center gap-2 cursor-pointer">
              <input id="pe-featured" type="checkbox" ${activePrj.featured ? 'checked' : ''} />
              <span>FEATURED (LARGE BENTO SLOT)</span>
            </label>
            <label class="flex items-center gap-2 cursor-pointer">
              <span>VISIBILITY:</span>
              <select id="pe-status" class="cyber-input w-auto">
                <option value="published" ${activePrj.status === 'published' ? 'selected' : ''}>PUBLISHED</option>
                <option value="draft" ${activePrj.status === 'draft' ? 'selected' : ''}>DRAFT (HIDDEN)</option>
              </select>
            </label>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="tech-label block mb-1">SHORT DESCRIPTION (CARD SUMMARY)</label>
              <textarea id="pe-short" rows="3" class="cyber-input">${esc(activePrj.shortDesc)}</textarea>
            </div>
            <div>
              <label class="tech-label block mb-1">FULL PROJECT OVERVIEW</label>
              <textarea id="pe-desc" rows="3" class="cyber-input">${esc(activePrj.description)}</textarea>
            </div>
            <div>
              <label class="tech-label block mb-1">RESEARCH &amp; INSPIRATION</label>
              <textarea id="pe-research" rows="2" class="cyber-input">${esc(activePrj.research)}</textarea>
            </div>
            <div>
              <label class="tech-label block mb-1">DESIGN DEVELOPMENT</label>
              <textarea id="pe-dev" rows="2" class="cyber-input">${esc(activePrj.development)}</textarea>
            </div>
            <div>
              <label class="tech-label block mb-1">TECHNICAL DETAILS</label>
              <textarea id="pe-tech" rows="2" class="cyber-input">${esc(activePrj.technicalDetails)}</textarea>
            </div>
            <div>
              <label class="tech-label block mb-1">FINAL OUTCOMES</label>
              <textarea id="pe-outcomes" rows="2" class="cyber-input">${esc(activePrj.outcomes)}</textarea>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="tech-label block mb-1">CREDITS &amp; ACKNOWLEDGEMENTS</label>
              <input id="pe-credits" type="text" value="${esc(activePrj.credits)}" class="cyber-input" />
            </div>
            <div>
              <label class="tech-label block mb-1">EXTERNAL LINK (BEHANCE / URL)</label>
              <input id="pe-url" type="text" value="${esc(activePrj.externalUrl)}" class="cyber-input" />
            </div>
          </div>

          <!-- Cover & Gallery Images -->
          <div class="border-t border-[#1e1e1e] pt-4 space-y-4">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <div class="flex items-center gap-4">
                <img src="${covUrl}" class="w-28 h-20 object-cover border border-white" style="object-position: ${esc(activePrj.coverCrop || 'center center')};" />
                <div class="space-y-2 flex-1">
                  <label class="tech-label block">COVER PHOTOGRAPH &amp; CROP FOCUS</label>
                  <input id="pe-cover-upload" type="file" accept="image/jpeg,image/jpg,image/png,image/webp" class="cyber-input" />
                  <select id="pe-cover-crop" class="cyber-input">
                    ${['center center', 'center top', 'center bottom', 'left center', 'right center'].map((c) => `<option value="${c}" ${activePrj.coverCrop === c ? 'selected' : ''}>${c.toUpperCase()}</option>`).join('')}
                  </select>
                </div>
              </div>
              <div>
                <label class="tech-label block mb-1">UPLOAD MULTIPLE PROJECT IMAGES</label>
                <input id="pe-gallery-upload" type="file" accept="image/jpeg,image/jpg,image/png,image/webp" multiple class="cyber-input" />
              </div>
            </div>

            <div class="space-y-2">
              <div class="tech-label">// PROJECT CAROUSEL IMAGES (${(activePrj.images || []).length})</div>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-3">${imgsHtml.join('')}</div>
            </div>
          </div>

          <div class="flex justify-end gap-2 pt-2">
            <button type="submit" class="cyber-btn cyber-btn-primary">SAVE PROJECT CHANGES</button>
          </div>
        </form>
      `;
    }

    mount.innerHTML = `
      <div class="space-y-6">
        <div class="cyber-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div class="space-y-2">
            <div class="tech-label">// PROJECT CATEGORIES</div>
            <div class="flex flex-wrap gap-2">${catsHtml}</div>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <input id="new-prj-cat" type="text" placeholder="New Category Name" class="cyber-input w-48" />
            <button type="button" id="btn-add-prj-cat" class="cyber-btn cyber-btn-sm">+ ADD CATEGORY</button>
            <button type="button" id="btn-new-prj" class="cyber-btn cyber-btn-primary cyber-btn-sm">+ NEW PROJECT</button>
          </div>
        </div>

        ${editorHtml}

        <div class="space-y-3" id="projects-drag-list">
          <div class="tech-label">// DRAG ROWS TO REORDER PROJECTS (${draft.projects.length} TOTAL)</div>
          ${rowsHtml.join('')}
        </div>
      </div>
    `;

    // Category creation / deletion
    document.getElementById('btn-add-prj-cat').addEventListener('click', async () => {
      const val = document.getElementById('new-prj-cat').value.trim();
      if (val && !draft.categories.includes(val)) {
        draft.categories.push(val);
        await persistDraft('CATEGORY ADDED');
        renderProjectsTab(mount);
      }
    });

    mount.querySelectorAll('[data-del-cat]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        draft.categories.splice(parseInt(btn.getAttribute('data-del-cat'), 10), 1);
        await persistDraft('CATEGORY REMOVED');
        renderProjectsTab(mount);
      });
    });

    // Add New Project
    document.getElementById('btn-new-prj').addEventListener('click', async () => {
      const nextNum = draft.projects.length + 1;
      const code = String(nextNum).padStart(2, '0');
      const newPrj = {
        id: 'PRJ_' + Date.now(),
        code,
        title: 'UNTITLED PROJECT',
        category: draft.categories[0] || 'Fashion Design',
        projectType: 'Editorial Study',
        year: '2026',
        featured: false,
        status: 'draft',
        order: nextNum,
        shortDesc: 'Short editorial summary of this project.',
        description: '',
        research: '',
        development: '',
        technicalDetails: '',
        outcomes: '',
        credits: 'Bhavya Grover',
        externalUrl: '',
        coverSrc: ArchiveStore.makePlaceholderSvg(`PRJ_${code}`, 'NEW PROJECT', 'UPLOAD COVER IN OWNER MODE', 'landscape'),
        coverCrop: 'center center',
        isPlaceholder: true,
        images: []
      };
      draft.projects.push(newPrj);
      editingProjectId = newPrj.id;
      await persistDraft('NEW PROJECT CREATED AS DRAFT');
      renderProjectsTab(mount);
    });

    // Row actions + Drag & Drop
    mount.querySelectorAll('[data-prj-idx]').forEach((row) => {
      row.addEventListener('dragstart', () => {
        dragIndex = parseInt(row.getAttribute('data-prj-idx'), 10);
      });
      row.addEventListener('dragover', (e) => e.preventDefault());
      row.addEventListener('drop', async (e) => {
        e.preventDefault();
        const targetIdx = parseInt(row.getAttribute('data-prj-idx'), 10);
        if (dragIndex === null || dragIndex === targetIdx) return;
        const [moved] = draft.projects.splice(dragIndex, 1);
        draft.projects.splice(targetIdx, 0, moved);
        draft.projects.forEach((p, idx) => { p.order = idx + 1; });
        dragIndex = null;
        await persistDraft('PROJECT ORDER UPDATED');
        renderProjectsTab(mount);
      });
    });

    mount.querySelectorAll('[data-prj-move]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const [idxStr, deltaStr] = btn.getAttribute('data-prj-move').split(',');
        const idx = parseInt(idxStr, 10), delta = parseInt(deltaStr, 10);
        const swap = idx + delta;
        if (swap < 0 || swap >= draft.projects.length) return;
        const [item] = draft.projects.splice(idx, 1);
        draft.projects.splice(swap, 0, item);
        draft.projects.forEach((p, k) => { p.order = k + 1; });
        await persistDraft('PROJECT MOVED');
        renderProjectsTab(mount);
      });
    });

    mount.querySelectorAll('[data-prj-toggle-pub]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const p = draft.projects.find((x) => x.id === btn.getAttribute('data-prj-toggle-pub'));
        if (!p) return;
        p.status = p.status === 'published' ? 'draft' : 'published';
        await persistDraft(`PROJECT MARKED ${p.status.toUpperCase()}`);
        renderProjectsTab(mount);
      });
    });

    mount.querySelectorAll('[data-prj-dup]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const src = draft.projects.find((x) => x.id === btn.getAttribute('data-prj-dup'));
        if (!src) return;
        const copy = JSON.parse(JSON.stringify(src));
        copy.id = 'PRJ_' + Date.now();
        copy.title = `${src.title} (COPY)`;
        copy.status = 'draft';
        copy.order = draft.projects.length + 1;
        draft.projects.push(copy);
        editingProjectId = copy.id;
        await persistDraft('PROJECT DUPLICATED AS DRAFT');
        renderProjectsTab(mount);
      });
    });

    mount.querySelectorAll('[data-prj-edit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        editingProjectId = btn.getAttribute('data-prj-edit');
        renderProjectsTab(mount);
      });
    });

    mount.querySelectorAll('[data-prj-del]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-prj-del');
        if (!confirm('Delete this project from draft?')) return;
        draft.projects = draft.projects.filter((x) => x.id !== id);
        if (editingProjectId === id) editingProjectId = null;
        await persistDraft('PROJECT REMOVED FROM DRAFT');
        renderProjectsTab(mount);
      });
    });

    // Editor form listeners
    if (activePrj) {
      document.getElementById('btn-close-prj-edit').addEventListener('click', () => {
        editingProjectId = null;
        renderProjectsTab(mount);
      });

      document.getElementById('prj-editor-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        activePrj.code = document.getElementById('pe-code').value.trim();
        activePrj.title = document.getElementById('pe-title').value.trim();
        activePrj.category = document.getElementById('pe-cat').value;
        activePrj.projectType = document.getElementById('pe-type').value.trim();
        activePrj.year = document.getElementById('pe-year').value.trim();
        activePrj.featured = document.getElementById('pe-featured').checked;
        activePrj.status = document.getElementById('pe-status').value;
        activePrj.shortDesc = document.getElementById('pe-short').value.trim();
        activePrj.description = document.getElementById('pe-desc').value.trim();
        activePrj.research = document.getElementById('pe-research').value.trim();
        activePrj.development = document.getElementById('pe-dev').value.trim();
        activePrj.technicalDetails = document.getElementById('pe-tech').value.trim();
        activePrj.outcomes = document.getElementById('pe-outcomes').value.trim();
        activePrj.credits = document.getElementById('pe-credits').value.trim();
        activePrj.externalUrl = document.getElementById('pe-url').value.trim();
        activePrj.coverCrop = document.getElementById('pe-cover-crop').value;

        mount.querySelectorAll('[data-pimg-cap]').forEach((inp) => {
          const idx = parseInt(inp.getAttribute('data-pimg-cap'), 10);
          if (activePrj.images[idx]) activePrj.images[idx].caption = inp.value;
        });

        await persistDraft('PROJECT SAVED TO DRAFT');
        renderProjectsTab(mount);
      });

      document.getElementById('pe-cover-upload').addEventListener('change', async (e) => {
        const f = e.target.files[0];
        if (!f) return;
        activePrj.coverSrc = await ArchiveStore.saveMediaFile(f, 'PRJ_COV');
        activePrj.isPlaceholder = false;
        await persistDraft('PROJECT COVER UPDATED');
        renderProjectsTab(mount);
      });

      document.getElementById('pe-gallery-upload').addEventListener('change', async (e) => {
        const files = Array.from(e.target.files || []);
        if (!files.length) return;
        activePrj.images = activePrj.images || [];
        for (const f of files) {
          const ref = await ArchiveStore.saveMediaFile(f, 'PRJ_IMG');
          activePrj.images.push({ src: ref, caption: f.name.replace(/\.[^/.]+$/, '') });
          if (activePrj.isPlaceholder) {
            activePrj.coverSrc = ref;
            activePrj.isPlaceholder = false;
          }
        }
        await persistDraft(`ADDED ${files.length} IMAGE(S) TO PROJECT`);
        renderProjectsTab(mount);
      });

      mount.querySelectorAll('[data-pimg-move]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const [idxStr, dStr] = btn.getAttribute('data-pimg-move').split(',');
          const idx = parseInt(idxStr, 10), swap = idx + parseInt(dStr, 10);
          if (swap < 0 || swap >= activePrj.images.length) return;
          const [m] = activePrj.images.splice(idx, 1);
          activePrj.images.splice(swap, 0, m);
          await persistDraft('IMAGE ORDER UPDATED');
          renderProjectsTab(mount);
        });
      });

      mount.querySelectorAll('[data-pimg-cover]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const idx = parseInt(btn.getAttribute('data-pimg-cover'), 10);
          if (activePrj.images[idx]) {
            activePrj.coverSrc = activePrj.images[idx].src;
            activePrj.isPlaceholder = false;
            await persistDraft('PROJECT COVER UPDATED');
            renderProjectsTab(mount);
          }
        });
      });

      mount.querySelectorAll('[data-pimg-del]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const idx = parseInt(btn.getAttribute('data-pimg-del'), 10);
          activePrj.images.splice(idx, 1);
          await persistDraft('IMAGE REMOVED');
          renderProjectsTab(mount);
        });
      });
    }
  }

  /* ========================================================================
     TAB 03 // PHOTOGRAPHY ARCHIVE MANAGER
     ======================================================================== */
  async function renderGalleryTab(mount) {
    draft.gallery.sort((a, b) => (a.order || 999) - (b.order || 999));

    const catsHtml = (draft.galleryCategories || []).map((c, idx) => `
      <span class="cyber-badge gap-2">
        <span>${esc(c)}</span>
        <button type="button" data-del-gcat="${idx}" class="text-red-400 hover:text-white">✕</button>
      </span>
    `).join('');

    const catOptions = (draft.galleryCategories || []).map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join('');

    const itemsHtml = [];
    for (let i = 0; i < draft.gallery.length; i++) {
      const p = draft.gallery[i];
      const u = await resolve(p.src);
      itemsHtml.push(`
        <div draggable="true" data-pho-idx="${i}" class="cyber-card p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-grab ${editingPhotoId === p.id ? 'border-white' : ''}">
          <div class="flex items-center gap-3.5 min-w-0">
            <span class="font-mono-tech text-xs text-[#666]">⋮⋮</span>
            <img src="${u}" class="w-16 h-14 object-cover border border-[#2d2d2d] flex-shrink-0" />
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-2 font-mono-tech text-[10px] text-[#888]">
                <span class="text-white font-bold">#${String(p.order || i + 1).padStart(2, '0')}</span>
                <span>${esc(p.category)}</span>
                <span>• ${esc(p.aspectRatio)}</span>
                ${p.featured ? '<span class="bg-white text-black px-1.5 font-bold">FEATURED</span>' : ''}
                <span class="${p.visible !== false ? 'text-emerald-400' : 'text-amber-400'}">[${p.visible !== false ? 'VISIBLE' : 'HIDDEN'}]</span>
              </div>
              <div class="font-bold text-white text-sm truncate">${esc(p.title)}</div>
              <div class="text-xs text-[#888] truncate">${esc(p.caption)}</div>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-1.5 flex-shrink-0">
            <button type="button" data-pho-move="${i},-1" class="cyber-btn cyber-btn-sm">↑</button>
            <button type="button" data-pho-move="${i},1" class="cyber-btn cyber-btn-sm">↓</button>
            <button type="button" data-pho-feat="${p.id}" class="cyber-btn cyber-btn-sm">${p.featured ? 'UNFEATURE' : 'FEATURE'}</button>
            <button type="button" data-pho-vis="${p.id}" class="cyber-btn cyber-btn-sm">${p.visible !== false ? 'HIDE' : 'SHOW'}</button>
            <button type="button" data-pho-edit="${p.id}" class="cyber-btn cyber-btn-primary cyber-btn-sm">EDIT</button>
            <button type="button" data-pho-del="${p.id}" class="cyber-btn cyber-btn-sm border-red-500/40 text-red-400">✕</button>
          </div>
        </div>
      `);
    }

    const activePho = editingPhotoId ? draft.gallery.find((p) => p.id === editingPhotoId) : null;
    let editForm = '';
    if (activePho) {
      const catSel = (draft.galleryCategories || []).map((c) => `<option value="${esc(c)}" ${activePho.category === c ? 'selected' : ''}>${esc(c)}</option>`).join('');
      const ratioSel = ['portrait', 'landscape', 'square', 'panoramic', 'auto']
        .map((r) => `<option value="${r}" ${activePho.aspectRatio === r ? 'selected' : ''}>${r.toUpperCase()}</option>`)
        .join('');
      editForm = `
        <form id="pho-edit-form" class="cyber-card border-white p-5 space-y-4">
          <div class="flex items-center justify-between border-b border-[#1e1e1e] pb-2.5">
            <span class="tech-label text-white">EDIT PHOTOGRAPH // ${esc(activePho.title)}</span>
            <button type="button" id="btn-close-pho-edit" class="cyber-btn cyber-btn-sm">CLOSE ✕</button>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div><label class="tech-label block mb-1">TITLE</label><input id="ghe-title" type="text" value="${esc(activePho.title)}" class="cyber-input" /></div>
            <div><label class="tech-label block mb-1">CATEGORY</label><select id="ghe-cat" class="cyber-input">${catSel}</select></div>
            <div><label class="tech-label block mb-1">ASPECT RATIO</label><select id="ghe-ratio" class="cyber-input">${ratioSel}</select></div>
            <div><label class="tech-label block mb-1">LOCATION</label><input id="ghe-loc" type="text" value="${esc(activePho.location)}" class="cyber-input" /></div>
            <div><label class="tech-label block mb-1">DATE</label><input id="ghe-date" type="text" value="${esc(activePho.date)}" class="cyber-input" /></div>
            <div><label class="tech-label block mb-1">REPLACE IMAGE FILE</label><input id="ghe-img" type="file" accept="image/jpeg,image/jpg,image/png,image/webp" class="cyber-input" /></div>
          </div>
          <div>
            <label class="tech-label block mb-1">CAPTION</label>
            <textarea id="ghe-cap" rows="2" class="cyber-input">${esc(activePho.caption)}</textarea>
          </div>
          <div class="flex justify-end"><button type="submit" class="cyber-btn cyber-btn-primary cyber-btn-sm">SAVE PHOTOGRAPH</button></div>
        </form>
      `;
    }

    mount.innerHTML = `
      <div class="space-y-6">
        <!-- Upload Bulk Photographs -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <form id="pho-upload-form" class="lg:col-span-7 cyber-card p-5 space-y-4">
            <div class="tech-label text-white">// UPLOAD NEW PHOTOGRAPHS</div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div class="sm:col-span-3">
                <input id="gh-files" type="file" accept="image/jpeg,image/jpg,image/png,image/webp" multiple required class="cyber-input" />
              </div>
              <div>
                <label class="tech-label block mb-1">CATEGORY</label>
                <select id="gh-up-cat" class="cyber-input">${catOptions}</select>
              </div>
              <div>
                <label class="tech-label block mb-1">ASPECT RATIO</label>
                <select id="gh-up-ratio" class="cyber-input">
                  <option value="portrait">PORTRAIT (3:4)</option>
                  <option value="landscape" selected>LANDSCAPE (4:3)</option>
                  <option value="square">SQUARE (1:1)</option>
                  <option value="panoramic">PANORAMIC (16:9)</option>
                  <option value="auto">ORIGINAL RATIO</option>
                </select>
              </div>
              <div>
                <label class="tech-label block mb-1">LOCATION</label>
                <input id="gh-up-loc" type="text" placeholder="Punjab, India" class="cyber-input" />
              </div>
            </div>
            <div class="flex flex-wrap items-center justify-between gap-3">
              <label class="font-mono-tech text-xs flex items-center gap-2">
                <input id="gh-up-feat" type="checkbox" />
                <span>MARK AS FEATURED BENTO</span>
              </label>
              <button type="submit" class="cyber-btn cyber-btn-primary cyber-btn-sm">+ ADD TO PHOTOGRAPHY ARCHIVE ↑</button>
            </div>
          </form>

          <div class="lg:col-span-5 cyber-card p-5 space-y-4">
            <div class="tech-label text-white">// GALLERY CATEGORIES</div>
            <div class="flex flex-wrap gap-2">${catsHtml}</div>
            <div class="flex gap-2">
              <input id="new-gcat" type="text" placeholder="New Category..." class="cyber-input flex-1" />
              <button type="button" id="btn-add-gcat" class="cyber-btn cyber-btn-sm">+ ADD</button>
            </div>
          </div>
        </div>

        ${editForm}

        <div class="space-y-2.5">
          <div class="flex items-center justify-between">
            <div class="tech-label">// DRAG TO REORDER MASONRY STREAM (${draft.gallery.length} FRAMES)</div>
            <a href="gallery.html?preview=draft" target="_blank" rel="noopener" class="cyber-btn cyber-btn-sm">PREVIEW MASONRY LAYOUT ↗</a>
          </div>
          ${itemsHtml.join('')}
        </div>
      </div>
    `;

    document.getElementById('pho-upload-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const files = Array.from(document.getElementById('gh-files').files || []);
      if (!files.length) return;
      const cat = document.getElementById('gh-up-cat').value;
      const ratio = document.getElementById('gh-up-ratio').value;
      const loc = document.getElementById('gh-up-loc').value.trim() || 'Punjab, India';
      const feat = document.getElementById('gh-up-feat').checked;

      for (const f of files) {
        const ref = await ArchiveStore.saveMediaFile(f, 'PHO');
        draft.gallery.push({
          id: 'PHO_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
          order: draft.gallery.length + 1,
          category: cat,
          title: f.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').toUpperCase(),
          caption: '',
          location: loc,
          date: String(new Date().getFullYear()),
          aspectRatio: ratio,
          featured: feat,
          visible: true,
          isPlaceholder: false,
          src: ref
        });
      }
      await persistDraft(`UPLOADED ${files.length} PHOTOGRAPH(S)`);
      renderGalleryTab(mount);
    });

    document.getElementById('btn-add-gcat').addEventListener('click', async () => {
      const val = document.getElementById('new-gcat').value.trim();
      if (val && !draft.galleryCategories.includes(val)) {
        draft.galleryCategories.push(val);
        await persistDraft('GALLERY CATEGORY ADDED');
        renderGalleryTab(mount);
      }
    });

    mount.querySelectorAll('[data-del-gcat]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        draft.galleryCategories.splice(parseInt(btn.getAttribute('data-del-gcat'), 10), 1);
        await persistDraft('CATEGORY REMOVED');
        renderGalleryTab(mount);
      });
    });

    mount.querySelectorAll('[data-pho-idx]').forEach((row) => {
      row.addEventListener('dragstart', () => { dragIndex = parseInt(row.getAttribute('data-pho-idx'), 10); });
      row.addEventListener('dragover', (e) => e.preventDefault());
      row.addEventListener('drop', async (e) => {
        e.preventDefault();
        const target = parseInt(row.getAttribute('data-pho-idx'), 10);
        if (dragIndex === null || dragIndex === target) return;
        const [m] = draft.gallery.splice(dragIndex, 1);
        draft.gallery.splice(target, 0, m);
        draft.gallery.forEach((p, idx) => { p.order = idx + 1; });
        dragIndex = null;
        await persistDraft('PHOTO ORDER UPDATED');
        renderGalleryTab(mount);
      });
    });

    mount.querySelectorAll('[data-pho-move]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const [iS, dS] = btn.getAttribute('data-pho-move').split(',');
        const i = parseInt(iS, 10), s = i + parseInt(dS, 10);
        if (s < 0 || s >= draft.gallery.length) return;
        const [m] = draft.gallery.splice(i, 1);
        draft.gallery.splice(s, 0, m);
        draft.gallery.forEach((p, k) => { p.order = k + 1; });
        await persistDraft('ORDER UPDATED');
        renderGalleryTab(mount);
      });
    });

    mount.querySelectorAll('[data-pho-feat]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const p = draft.gallery.find((x) => x.id === btn.getAttribute('data-pho-feat'));
        if (!p) return;
        p.featured = !p.featured;
        await persistDraft(p.featured ? 'MARKED FEATURED' : 'UNFEATURED');
        renderGalleryTab(mount);
      });
    });

    mount.querySelectorAll('[data-pho-vis]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const p = draft.gallery.find((x) => x.id === btn.getAttribute('data-pho-vis'));
        if (!p) return;
        p.visible = p.visible === false;
        await persistDraft(p.visible ? 'PHOTO VISIBLE' : 'PHOTO HIDDEN');
        renderGalleryTab(mount);
      });
    });

    mount.querySelectorAll('[data-pho-edit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        editingPhotoId = btn.getAttribute('data-pho-edit');
        renderGalleryTab(mount);
      });
    });

    mount.querySelectorAll('[data-pho-del]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-pho-del');
        if (!confirm('Delete this photograph from draft?')) return;
        draft.gallery = draft.gallery.filter((x) => x.id !== id);
        if (editingPhotoId === id) editingPhotoId = null;
        await persistDraft('PHOTOGRAPH REMOVED');
        renderGalleryTab(mount);
      });
    });

    if (activePho) {
      document.getElementById('btn-close-pho-edit').addEventListener('click', () => {
        editingPhotoId = null;
        renderGalleryTab(mount);
      });

      document.getElementById('ghe-img').addEventListener('change', async (e) => {
        const f = e.target.files[0];
        if (!f) return;
        activePho.src = await ArchiveStore.saveMediaFile(f, 'PHO');
        activePho.isPlaceholder = false;
        await persistDraft('PHOTO IMAGE REPLACED');
        renderGalleryTab(mount);
      });

      document.getElementById('pho-edit-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        activePho.title = document.getElementById('ghe-title').value.trim();
        activePho.category = document.getElementById('ghe-cat').value;
        activePho.aspectRatio = document.getElementById('ghe-ratio').value;
        activePho.location = document.getElementById('ghe-loc').value.trim();
        activePho.date = document.getElementById('ghe-date').value.trim();
        activePho.caption = document.getElementById('ghe-cap').value.trim();
        await persistDraft('PHOTOGRAPH METADATA SAVED');
        renderGalleryTab(mount);
      });
    }
  }

  /* ========================================================================
     TAB 04 // DISCIPLINES & ABOUT EDITOR
     ======================================================================== */
  async function renderAboutTab(mount) {
    const a = draft.about;
    const portraitUrl = await resolve(a.portraitSrc);

    const discCards = [];
    for (let i = 0; i < draft.disciplines.length; i++) {
      const d = draft.disciplines[i];
      const u = await resolve(d.previewSrc);
      discCards.push(`
        <div class="cyber-card p-4 space-y-3">
          <div class="flex items-center gap-3">
            <img src="${u}" class="w-16 h-16 object-cover border border-[#2d2d2d]" />
            <div class="flex-1 space-y-1">
              <div class="tech-label">${esc(d.code)} // DISCIPLINE</div>
              <input type="text" data-disc-title="${i}" value="${esc(d.title)}" class="cyber-input" />
            </div>
          </div>
          <input type="text" data-disc-tags="${i}" value="${esc((d.tags || []).join(', '))}" placeholder="Comma-separated tags" class="cyber-input" />
          <textarea data-disc-sum="${i}" rows="2" class="cyber-input">${esc(d.summary)}</textarea>
          <input type="file" data-disc-img="${i}" accept="image/jpeg,image/jpg,image/png,image/webp" class="cyber-input" />
        </div>
      `);
    }

    const skillsBadges = (a.skills || []).map((s, idx) => `
      <span class="cyber-badge gap-2">${esc(s)} <button type="button" data-del-skill="${idx}" class="text-red-400">✕</button></span>
    `).join('');

    const expRows = (a.experience || []).map((ex, idx) => `
      <div class="border border-[#262626] p-3 space-y-2">
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <input type="text" data-exp-role="${idx}" value="${esc(ex.role)}" placeholder="Role" class="cyber-input" />
          <input type="text" data-exp-place="${idx}" value="${esc(ex.place)}" placeholder="Studio / Context" class="cyber-input" />
          <input type="text" data-exp-period="${idx}" value="${esc(ex.period)}" placeholder="Year" class="cyber-input" />
        </div>
        <div class="flex gap-2">
          <input type="text" data-exp-notes="${idx}" value="${esc(ex.notes)}" placeholder="Details..." class="cyber-input flex-1" />
          <button type="button" data-del-exp="${idx}" class="cyber-btn cyber-btn-sm border-red-500/40 text-red-400">✕</button>
        </div>
      </div>
    `).join('');

    const customRows = (a.customBlocks || []).map((b, idx) => `
      <div class="border border-[#262626] p-3 space-y-2">
        <div class="flex gap-2">
          <input type="text" data-cblk-head="${idx}" value="${esc(b.heading)}" placeholder="Block Heading" class="cyber-input flex-1" />
          <button type="button" data-del-cblk="${idx}" class="cyber-btn cyber-btn-sm border-red-500/40 text-red-400">✕</button>
        </div>
        <textarea data-cblk-body="${idx}" rows="2" class="cyber-input">${esc(b.body)}</textarea>
      </div>
    `).join('');

    mount.innerHTML = `
      <div class="space-y-6">
        <div class="cyber-card p-6 space-y-4">
          <div class="flex items-center justify-between border-b border-[#1e1e1e] pb-3">
            <h2 class="text-card-title text-white">DISCIPLINES CARDS</h2>
            <button type="button" id="btn-save-disc" class="cyber-btn cyber-btn-primary cyber-btn-sm">SAVE DISCIPLINES</button>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">${discCards.join('')}</div>
        </div>

        <form id="about-form" class="cyber-card p-6 space-y-5">
          <div class="flex items-center justify-between border-b border-[#1e1e1e] pb-3">
            <h2 class="text-card-title text-white">ABOUT SECTION &amp; BIOGRAPHY</h2>
            <button type="submit" class="cyber-btn cyber-btn-primary cyber-btn-sm">SAVE ABOUT SECTION</button>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div class="lg:col-span-4 space-y-3">
              <div class="aspect-[3/4] border border-[#2d2d2d] bg-[#080808] overflow-hidden">
                <img src="${portraitUrl}" class="w-full h-full object-cover" />
              </div>
              <label class="tech-label block">UPLOAD PORTRAIT PHOTO</label>
              <input id="ab-portrait-up" type="file" accept="image/jpeg,image/jpg,image/png,image/webp" class="cyber-input" />
            </div>

            <div class="lg:col-span-8 space-y-4">
              <div><label class="tech-label block mb-1">PERSONAL INTRODUCTION</label><textarea id="ab-intro" rows="2" class="cyber-input">${esc(a.intro)}</textarea></div>
              <div><label class="tech-label block mb-1">CREATIVE PHILOSOPHY</label><textarea id="ab-phil" rows="3" class="cyber-input">${esc(a.philosophy)}</textarea></div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div><label class="tech-label block mb-1">EDUCATIONAL BACKGROUND</label><textarea id="ab-edu" rows="2" class="cyber-input">${esc(a.education)}</textarea></div>
                <div><label class="tech-label block mb-1">CURRENT DIRECTION</label><textarea id="ab-dir" rows="2" class="cyber-input">${esc(a.direction)}</textarea></div>
              </div>
              <div><label class="tech-label block mb-1">AREAS OF INTEREST</label><input id="ab-int" type="text" value="${esc(a.interests)}" class="cyber-input" /></div>

              <div class="space-y-2 border-t border-[#1e1e1e] pt-3">
                <div class="tech-label">// SKILLS</div>
                <div class="flex flex-wrap gap-2">${skillsBadges}</div>
                <div class="flex gap-2">
                  <input id="ab-new-skill" type="text" placeholder="Add Skill..." class="cyber-input flex-1" />
                  <button type="button" id="btn-add-skill" class="cyber-btn cyber-btn-sm">+ ADD SKILL</button>
                </div>
              </div>

              <div class="space-y-2 border-t border-[#1e1e1e] pt-3">
                <div class="flex items-center justify-between"><span class="tech-label">// EXPERIENCE ENTRIES</span><button type="button" id="btn-add-exp" class="cyber-btn cyber-btn-sm">+ ADD EXPERIENCE</button></div>
                <div class="space-y-2">${expRows}</div>
              </div>

              <div class="space-y-2 border-t border-[#1e1e1e] pt-3">
                <div class="flex items-center justify-between"><span class="tech-label">// CUSTOM INFORMATION BLOCKS</span><button type="button" id="btn-add-cblk" class="cyber-btn cyber-btn-sm">+ ADD INFO BLOCK</button></div>
                <div class="space-y-2">${customRows}</div>
              </div>
            </div>
          </div>
          <div class="flex justify-end"><button type="submit" class="cyber-btn cyber-btn-primary">SAVE ABOUT DRAFT</button></div>
        </form>
      </div>
    `;

    document.getElementById('btn-save-disc').addEventListener('click', async () => {
      draft.disciplines.forEach((d, i) => {
        d.title = mount.querySelector(`[data-disc-title="${i}"]`).value.trim();
        d.tags = mount.querySelector(`[data-disc-tags="${i}"]`).value.split(',').map((t) => t.trim()).filter(Boolean);
        d.summary = mount.querySelector(`[data-disc-sum="${i}"]`).value.trim();
      });
      await persistDraft('DISCIPLINES SAVED TO DRAFT');
    });

    mount.querySelectorAll('[data-disc-img]').forEach((inp) => {
      inp.addEventListener('change', async (e) => {
        const idx = parseInt(inp.getAttribute('data-disc-img'), 10);
        const f = e.target.files[0];
        if (!f) return;
        draft.disciplines[idx].previewSrc = await ArchiveStore.saveMediaFile(f, 'DISC');
        await persistDraft('DISCIPLINE PREVIEW UPDATED');
        renderAboutTab(mount);
      });
    });

    document.getElementById('ab-portrait-up').addEventListener('change', async (e) => {
      const f = e.target.files[0];
      if (!f) return;
      a.portraitSrc = await ArchiveStore.saveMediaFile(f, 'PORTRAIT');
      a.portraitIsPlaceholder = false;
      await persistDraft('PORTRAIT UPLOADED');
      renderAboutTab(mount);
    });

    document.getElementById('btn-add-skill').addEventListener('click', async () => {
      const val = document.getElementById('ab-new-skill').value.trim();
      if (val) {
        a.skills.push(val);
        await persistDraft('SKILL ADDED');
        renderAboutTab(mount);
      }
    });

    mount.querySelectorAll('[data-del-skill]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        a.skills.splice(parseInt(btn.getAttribute('data-del-skill'), 10), 1);
        await persistDraft('SKILL REMOVED');
        renderAboutTab(mount);
      });
    });

    document.getElementById('btn-add-exp').addEventListener('click', async () => {
      a.experience.push({ role: 'New Role', place: 'Studio / Label', period: '2026', notes: '' });
      await persistDraft('EXPERIENCE ADDED');
      renderAboutTab(mount);
    });

    mount.querySelectorAll('[data-del-exp]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        a.experience.splice(parseInt(btn.getAttribute('data-del-exp'), 10), 1);
        await persistDraft('EXPERIENCE REMOVED');
        renderAboutTab(mount);
      });
    });

    document.getElementById('btn-add-cblk').addEventListener('click', async () => {
      a.customBlocks = a.customBlocks || [];
      a.customBlocks.push({ heading: 'EXHIBITIONS / PRESS', body: 'Details here...' });
      await persistDraft('INFO BLOCK ADDED');
      renderAboutTab(mount);
    });

    mount.querySelectorAll('[data-del-cblk]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        a.customBlocks.splice(parseInt(btn.getAttribute('data-del-cblk'), 10), 1);
        await persistDraft('BLOCK REMOVED');
        renderAboutTab(mount);
      });
    });

    document.getElementById('about-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      a.intro = document.getElementById('ab-intro').value.trim();
      a.philosophy = document.getElementById('ab-phil').value.trim();
      a.education = document.getElementById('ab-edu').value.trim();
      a.direction = document.getElementById('ab-dir').value.trim();
      a.interests = document.getElementById('ab-int').value.trim();
      a.experience.forEach((ex, i) => {
        ex.role = mount.querySelector(`[data-exp-role="${i}"]`).value.trim();
        ex.place = mount.querySelector(`[data-exp-place="${i}"]`).value.trim();
        ex.period = mount.querySelector(`[data-exp-period="${i}"]`).value.trim();
        ex.notes = mount.querySelector(`[data-exp-notes="${i}"]`).value.trim();
      });
      (a.customBlocks || []).forEach((b, i) => {
        b.heading = mount.querySelector(`[data-cblk-head="${i}"]`).value.trim();
        b.body = mount.querySelector(`[data-cblk-body="${i}"]`).value.trim();
      });
      await persistDraft('ABOUT SECTION SAVED');
    });
  }

  /* ========================================================================
     TAB 05 // CONTACT, CV & WEBSITE SETTINGS
     ======================================================================== */
  async function renderContactTab(mount) {
    const c = draft.contact;
    const s = draft.settings;

    mount.innerHTML = `
      <form id="contact-settings-form" class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div class="cyber-card p-6 space-y-4">
          <div class="tech-label text-white border-b border-[#1e1e1e] pb-3">// CONTACT DETAILS &amp; AVAILABILITY</div>
          <div><label class="tech-label block mb-1">EMAIL</label><input id="cs-email" type="email" value="${esc(c.email)}" class="cyber-input" /></div>
          <div class="grid grid-cols-2 gap-3">
            <div><label class="tech-label block mb-1">WHATSAPP DISPLAY</label><input id="cs-wadisp" type="text" value="${esc(c.whatsappDisplay)}" class="cyber-input" /></div>
            <div><label class="tech-label block mb-1">WHATSAPP URL</label><input id="cs-waurl" type="text" value="${esc(c.whatsappUrl)}" class="cyber-input" /></div>
            <div><label class="tech-label block mb-1">INSTAGRAM HANDLE</label><input id="cs-igh" type="text" value="${esc(c.instagramHandle)}" class="cyber-input" /></div>
            <div><label class="tech-label block mb-1">INSTAGRAM URL</label><input id="cs-igu" type="text" value="${esc(c.instagramUrl)}" class="cyber-input" /></div>
            <div><label class="tech-label block mb-1">BEHANCE HANDLE</label><input id="cs-beh" type="text" value="${esc(c.behanceHandle)}" class="cyber-input" /></div>
            <div><label class="tech-label block mb-1">BEHANCE URL</label><input id="cs-beu" type="text" value="${esc(c.behanceUrl)}" class="cyber-input" /></div>
            <div><label class="tech-label block mb-1">LINKEDIN HANDLE</label><input id="cs-lih" type="text" value="${esc(c.linkedinHandle)}" class="cyber-input" /></div>
            <div><label class="tech-label block mb-1">LINKEDIN URL</label><input id="cs-liu" type="text" value="${esc(c.linkedinUrl)}" class="cyber-input" /></div>
          </div>
          <div><label class="tech-label block mb-1">AVAILABILITY TEXT</label><input id="cs-avail-txt" type="text" value="${esc(c.availabilityText)}" class="cyber-input" /></div>
          <label class="font-mono-tech text-xs flex items-center gap-2"><input id="cs-avail-on" type="checkbox" ${c.availabilityActive ? 'checked' : ''} /> <span>SHOW ACTIVE GREEN STATUS DOT</span></label>
        </div>

        <div class="cyber-card p-6 space-y-4">
          <div class="tech-label text-white border-b border-[#1e1e1e] pb-3">// CV DOCUMENT &amp; SEO SETTINGS</div>
          <div><label class="tech-label block mb-1">CV LINK URL (OR UPLOAD PDF BELOW)</label><input id="cs-cv-url" type="text" value="${esc(c.cvUrl)}" class="cyber-input" /></div>
          <div><label class="tech-label block mb-1">UPLOAD CV PDF FILE (STORED IN INDEXEDDB)</label><input id="cs-cv-pdf" type="file" accept="application/pdf" class="cyber-input" /></div>
          <div><label class="tech-label block mb-1">WEBSITE TITLE</label><input id="cs-title" type="text" value="${esc(s.siteTitle)}" class="cyber-input" /></div>
          <div><label class="tech-label block mb-1">SEO META DESCRIPTION</label><textarea id="cs-seo" rows="2" class="cyber-input">${esc(s.seoDescription)}</textarea></div>
          <div><label class="tech-label block mb-1">FOOTER TEXT</label><input id="cs-footer" type="text" value="${esc(s.footerText)}" class="cyber-input" /></div>
          <div class="pt-2 flex justify-end"><button type="submit" class="cyber-btn cyber-btn-primary">SAVE CONTACT &amp; SETTINGS</button></div>
        </div>
      </form>
    `;

    document.getElementById('cs-cv-pdf').addEventListener('change', async (e) => {
      const f = e.target.files[0];
      if (!f) return;
      c.cvUrl = await ArchiveStore.saveMediaFile(f, 'CV_PDF');
      await persistDraft('CV PDF UPLOADED TO VAULT');
      renderContactTab(mount);
    });

    document.getElementById('contact-settings-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      c.email = document.getElementById('cs-email').value.trim();
      c.whatsappDisplay = document.getElementById('cs-wadisp').value.trim();
      c.whatsappUrl = document.getElementById('cs-waurl').value.trim();
      c.instagramHandle = document.getElementById('cs-igh').value.trim();
      c.instagramUrl = document.getElementById('cs-igu').value.trim();
      c.behanceHandle = document.getElementById('cs-beh').value.trim();
      c.behanceUrl = document.getElementById('cs-beu').value.trim();
      c.linkedinHandle = document.getElementById('cs-lih').value.trim();
      c.linkedinUrl = document.getElementById('cs-liu').value.trim();
      c.availabilityText = document.getElementById('cs-avail-txt').value.trim();
      c.availabilityActive = document.getElementById('cs-avail-on').checked;
      c.cvUrl = document.getElementById('cs-cv-url').value.trim();
      s.siteTitle = document.getElementById('cs-title').value.trim();
      s.seoDescription = document.getElementById('cs-seo').value.trim();
      s.footerText = document.getElementById('cs-footer').value.trim();
      await persistDraft('CONTACT & SETTINGS SAVED');
    });
  }

  /* ========================================================================
     TAB 06 // OWNER MUSIC LIBRARY (MP3 ID3 EXTRACTION + ARTWORK + PLAYLIST)
     ======================================================================== */
  async function renderMusicTab(mount) {
    const m = draft.music;
    const trackRows = [];
    for (let i = 0; i < m.tracks.length; i++) {
      const t = m.tracks[i];
      const cov = t.coverSrc ? await resolve(t.coverSrc) : '';
      const isDef = m.defaultTrackId === t.id;
      trackRows.push(`
        <div class="cyber-card p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div class="flex items-center gap-4 flex-1 min-w-0">
            <div class="w-14 h-14 rounded-full border border-[#3a3a3a] bg-[#0c0c0c] overflow-hidden flex-shrink-0 flex items-center justify-center">
              ${cov ? `<img src="${cov}" class="w-full h-full object-cover" />` : `<span class="w-2.5 h-2.5 rounded-full border border-[#444]"></span>`}
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 flex-1">
              <input type="text" data-trk-title="${i}" value="${esc(t.title)}" placeholder="Title (blank if none)" class="cyber-input" />
              <input type="text" data-trk-artist="${i}" value="${esc(t.artist)}" placeholder="Artist (blank if none)" class="cyber-input" />
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2 flex-shrink-0">
            <label class="cyber-btn cyber-btn-sm cursor-pointer">
              <span>CHANGE ARTWORK</span>
              <input type="file" data-trk-art="${i}" accept="image/jpeg,image/jpg,image/png,image/webp" class="hidden" />
            </label>
            ${t.audioSrc && t.audioSrc.startsWith('idb://') ? `<button type="button" data-trk-extract="${i}" class="cyber-btn cyber-btn-sm">EXTRACT ID3</button>` : ''}
            ${t.coverSrc ? `<button type="button" data-trk-clear-art="${i}" class="cyber-btn cyber-btn-sm">CLEAR ART</button>` : ''}
            <button type="button" data-trk-move="${i},-1" class="cyber-btn cyber-btn-sm">↑</button>
            <button type="button" data-trk-move="${i},1" class="cyber-btn cyber-btn-sm">↓</button>
            <button type="button" data-trk-def="${t.id}" class="cyber-btn cyber-btn-sm ${isDef ? 'cyber-btn-primary' : ''}">${isDef ? 'DEFAULT ✓' : 'SET DEFAULT'}</button>
            ${m.tracks.length > 1 ? `<button type="button" data-trk-del="${t.id}" class="cyber-btn cyber-btn-sm border-red-500/40 text-red-400">✕</button>` : ''}
          </div>
        </div>
      `);
    }

    mount.innerHTML = `
      <div class="space-y-6">
        <div class="cyber-card p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 class="text-card-title text-white">VINYL MUSIC LIBRARY</h2>
            <p class="text-xs text-[#888] mt-1">Automatically extracts embedded ID3 metadata (title, artist &amp; album cover) from uploaded MP3s—leaving unavailable fields blank.</p>
          </div>
          <label class="font-mono-tech text-xs flex items-center gap-2 border border-[#2d2d2d] px-3 py-2 cursor-pointer">
            <input id="music-enabled-chk" type="checkbox" ${m.enabled !== false ? 'checked' : ''} />
            <span>ENABLE VINYL PLAYER ON SITE</span>
          </label>
        </div>

        <form id="music-upload-form" class="cyber-card p-6 space-y-4">
          <div class="tech-label text-white">// ADD NEW MP3 TRACK(S) &amp; AUTO-EXTRACT METADATA</div>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div><label class="tech-label block mb-1">MP3 AUDIO FILE(S)</label><input id="mu-files" type="file" accept="audio/mp3,audio/mpeg,audio/*" multiple required class="cyber-input" /></div>
            <div><label class="tech-label block mb-1">TRACK TITLE (AUTO / OPTIONAL)</label><input id="mu-title" type="text" placeholder="Extracted or leave blank" class="cyber-input" /></div>
            <div><label class="tech-label block mb-1">ARTIST NAME (AUTO / OPTIONAL)</label><input id="mu-artist" type="text" placeholder="Extracted or leave blank" class="cyber-input" /></div>
            <div><label class="tech-label block mb-1">OVERRIDE ARTWORK (OPTIONAL)</label><input id="mu-cover" type="file" accept="image/jpeg,image/jpg,image/png,image/webp" class="cyber-input" /></div>
          </div>

          <div id="mu-extract-preview" class="hidden border border-[#262626] bg-[#0a0a0a] p-3 flex items-center gap-3 font-mono-tech text-xs">
            <div id="mu-preview-art-box" class="w-12 h-12 rounded-full border border-[#3a3a3a] bg-[#141414] overflow-hidden flex-shrink-0 flex items-center justify-center">
              <img id="mu-preview-art" class="hidden w-full h-full object-cover" />
            </div>
            <div id="mu-extract-summary" class="text-[#b5b5b5]"></div>
          </div>

          <div class="flex justify-end"><button type="submit" class="cyber-btn cyber-btn-primary cyber-btn-sm">+ ADD TO PLAYLIST ↑</button></div>
        </form>

        <div class="space-y-3">
          <div class="flex items-center justify-between">
            <div class="tech-label">// PLAYLIST TRACKS (${m.tracks.length})</div>
            <button type="button" id="btn-save-tracks" class="cyber-btn cyber-btn-primary cyber-btn-sm">SAVE TRACK METADATA</button>
          </div>
          ${trackRows.join('')}
        </div>
      </div>
    `;

    document.getElementById('music-enabled-chk').addEventListener('change', async (e) => {
      m.enabled = e.target.checked;
      await persistDraft(m.enabled ? 'MUSIC PLAYER ENABLED' : 'MUSIC PLAYER DISABLED');
    });

    let lastPreviewUrl = null;
    document.getElementById('mu-files').addEventListener('change', async (e) => {
      const files = Array.from(e.target.files || []);
      const box = document.getElementById('mu-extract-preview');
      const artImg = document.getElementById('mu-preview-art');
      const sum = document.getElementById('mu-extract-summary');
      if (lastPreviewUrl) { URL.revokeObjectURL(lastPreviewUrl); lastPreviewUrl = null; }

      if (!files.length) {
        box.classList.add('hidden');
        return;
      }

      const meta = await ArchiveStore.extractAudioMetadata(files[0]);
      if (files.length === 1) {
        document.getElementById('mu-title').value = meta.title || '';
        document.getElementById('mu-artist').value = meta.artist || '';
      } else {
        document.getElementById('mu-title').value = '';
        document.getElementById('mu-artist').value = '';
      }

      if (meta.coverBlob) {
        lastPreviewUrl = URL.createObjectURL(meta.coverBlob);
        artImg.src = lastPreviewUrl;
        artImg.classList.remove('hidden');
      } else {
        artImg.removeAttribute('src');
        artImg.classList.add('hidden');
      }

      sum.textContent = files.length === 1
        ? `ID3 EXTRACTED — TITLE: ${meta.title || '(BLANK)'} • ARTIST: ${meta.artist || '(BLANK)'} • COVER: ${meta.coverBlob ? 'FOUND' : 'NONE (BLANK)'}`
        : `${files.length} FILES SELECTED — EACH TRACK WILL EXTRACT ITS OWN ID3 METADATA (BLANK IF MISSING).`;
      box.classList.remove('hidden');
    });

    document.getElementById('music-upload-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const files = Array.from(document.getElementById('mu-files').files || []);
      if (!files.length) return;
      const manualTitle = document.getElementById('mu-title').value.trim();
      const manualArtist = document.getElementById('mu-artist').value.trim();
      const manualCoverFile = document.getElementById('mu-cover').files[0];
      const manualCoverRef = manualCoverFile ? await ArchiveStore.saveMediaFile(manualCoverFile, 'COV') : '';

      for (const f of files) {
        const [audioRef, meta] = await Promise.all([
          ArchiveStore.saveMediaFile(f, 'MP3'),
          ArchiveStore.extractAudioMetadata(f)
        ]);

        let coverRef = manualCoverRef;
        if (!coverRef && meta.coverBlob) {
          coverRef = await ArchiveStore.saveMediaFile(meta.coverBlob, 'ID3_COV');
        }

        const title = (files.length === 1 && manualTitle) ? manualTitle : (meta.title || '');
        const artist = manualArtist || meta.artist || '';

        m.tracks.push({
          id: 'TRK_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
          title,
          artist,
          audioSrc: audioRef,
          coverSrc: coverRef || '',
          isBuiltIn: false
        });
      }
      await persistDraft(`ADDED ${files.length} TRACK(S)`);
      renderMusicTab(mount);
    });

    document.getElementById('btn-save-tracks').addEventListener('click', async () => {
      m.tracks.forEach((t, i) => {
        t.title = mount.querySelector(`[data-trk-title="${i}"]`).value.trim();
        t.artist = mount.querySelector(`[data-trk-artist="${i}"]`).value.trim();
      });
      await persistDraft('PLAYLIST METADATA SAVED');
    });

    mount.querySelectorAll('[data-trk-art]').forEach((inp) => {
      inp.addEventListener('change', async (e) => {
        const idx = parseInt(inp.getAttribute('data-trk-art'), 10);
        const f = e.target.files[0];
        if (!f) return;
        m.tracks[idx].coverSrc = await ArchiveStore.saveMediaFile(f, 'COV');
        await persistDraft('ALBUM ARTWORK UPDATED');
        renderMusicTab(mount);
      });
    });

    mount.querySelectorAll('[data-trk-clear-art]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const idx = parseInt(btn.getAttribute('data-trk-clear-art'), 10);
        m.tracks[idx].coverSrc = '';
        await persistDraft('ARTWORK CLEARED');
        renderMusicTab(mount);
      });
    });

    mount.querySelectorAll('[data-trk-extract]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const idx = parseInt(btn.getAttribute('data-trk-extract'), 10);
        const t = m.tracks[idx];
        const blob = await ArchiveStore.getMediaBlob(t.audioSrc);
        if (!blob) {
          CyberUI.showToast('AUDIO FILE BLOB NOT FOUND');
          return;
        }
        const meta = await ArchiveStore.extractAudioMetadata(blob);
        t.title = meta.title || '';
        t.artist = meta.artist || '';
        t.coverSrc = meta.coverBlob ? await ArchiveStore.saveMediaFile(meta.coverBlob, 'ID3_COV') : '';
        await persistDraft('RE-EXTRACTED ID3 METADATA');
        renderMusicTab(mount);
      });
    });

    mount.querySelectorAll('[data-trk-move]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const [iS, dS] = btn.getAttribute('data-trk-move').split(',');
        const i = parseInt(iS, 10), s = i + parseInt(dS, 10);
        if (s < 0 || s >= m.tracks.length) return;
        const [mv] = m.tracks.splice(i, 1);
        m.tracks.splice(s, 0, mv);
        await persistDraft('PLAYLIST REORDERED');
        renderMusicTab(mount);
      });
    });

    mount.querySelectorAll('[data-trk-def]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        m.defaultTrackId = btn.getAttribute('data-trk-def');
        await persistDraft('DEFAULT TRACK SET');
        renderMusicTab(mount);
      });
    });

    mount.querySelectorAll('[data-trk-del]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-trk-del');
        m.tracks = m.tracks.filter((x) => x.id !== id);
        if (m.defaultTrackId === id && m.tracks[0]) m.defaultTrackId = m.tracks[0].id;
        await persistDraft('TRACK REMOVED');
        renderMusicTab(mount);
      });
    });
  }

  /* ========================================================================
     TAB 07 // APPEARANCE, SECTION ORDERING & FULL JSON/MEDIA BACKUP
     ======================================================================== */
  async function renderAppearanceTab(mount) {
    const s = draft.settings;
    const secRows = (s.sectionOrder || []).map((key, idx) => `
      <div class="flex items-center justify-between border border-[#262626] bg-[#0b0b0b] px-3.5 py-2.5">
        <label class="flex items-center gap-2.5 font-mono-tech text-xs cursor-pointer">
          <input type="checkbox" data-sec-enable="${esc(key)}" ${s.enabledSections[key] !== false ? 'checked' : ''} />
          <span class="uppercase text-white">${esc(key)} SECTION</span>
        </label>
        <div class="flex gap-1.5">
          <button type="button" data-sec-move="${idx},-1" class="cyber-btn cyber-btn-sm">↑</button>
          <button type="button" data-sec-move="${idx},1" class="cyber-btn cyber-btn-sm">↓</button>
        </div>
      </div>
    `).join('');

    mount.innerHTML = `
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div class="cyber-card p-6 space-y-5">
          <div class="tech-label text-white border-b border-[#1e1e1e] pb-3">// APPEARANCE &amp; HOMEPAGE SECTIONS</div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="tech-label block mb-1.5">ACCENT HIGHLIGHT TOKEN</label>
              <div class="flex items-center gap-2">
                <input id="ap-accent" type="color" value="${esc(s.accentColor || '#ffffff')}" class="w-12 h-10 bg-transparent border border-[#333] cursor-pointer" />
                <button type="button" id="ap-accent-reset" class="cyber-btn cyber-btn-sm">RESET #FFFFFF</button>
              </div>
            </div>
            <div>
              <label class="tech-label block mb-1.5">WORK LAYOUT VARIATION</label>
              <select id="ap-layout" class="cyber-input">
                <option value="asymmetric" ${s.layoutVariation === 'asymmetric' ? 'selected' : ''}>ASYMMETRIC BENTO</option>
                <option value="editorial-wide" ${s.layoutVariation === 'editorial-wide' ? 'selected' : ''}>EDITORIAL TWO-COLUMN</option>
              </select>
            </div>
          </div>

          <div class="space-y-2">
            <div class="tech-label">// SECTION ORDER &amp; VISIBILITY</div>
            ${secRows}
          </div>
        </div>

        <div class="cyber-card p-6 space-y-5">
          <div class="tech-label text-white border-b border-[#1e1e1e] pb-3">// BACKUP, EXPORT &amp; RESTORATION</div>
          <p class="text-xs text-[#a8a8a8] leading-relaxed">
            Download a portable JSON backup containing your configuration, projects, photography order, and uploaded binary images/MP3 files—or restore an earlier snapshot anytime.
          </p>

          <div class="space-y-2.5">
            <button type="button" id="btn-export-full" class="cyber-btn cyber-btn-primary w-full">EXPORT FULL BACKUP JSON (WITH MEDIA) ↓</button>
            <button type="button" id="btn-export-meta" class="cyber-btn w-full">EXPORT PROJECT &amp; TEXT CONFIG JSON ↓</button>
          </div>

          <div class="border-t border-[#1e1e1e] pt-4 space-y-2">
            <label class="tech-label block">IMPORT PREVIOUS BACKUP JSON</label>
            <input id="inp-import-json" type="file" accept="application/json,.json" class="cyber-input" />
          </div>

          <div class="border-t border-[#1e1e1e] pt-4">
            <button type="button" id="btn-factory-reset" class="cyber-btn cyber-btn-sm border-red-500/40 text-red-400 w-full">RESET DRAFT TO INITIAL PLACEHOLDER DEFAULTS</button>
          </div>
        </div>
      </div>
    `;

    document.getElementById('ap-accent').addEventListener('change', async (e) => {
      s.accentColor = e.target.value;
      CyberUI.applyDesignSettings(draft);
      await persistDraft('ACCENT COLOR UPDATED');
    });

    document.getElementById('ap-accent-reset').addEventListener('click', async () => {
      s.accentColor = '#ffffff';
      CyberUI.applyDesignSettings(draft);
      await persistDraft('ACCENT RESET TO WHITE');
      renderAppearanceTab(mount);
    });

    document.getElementById('ap-layout').addEventListener('change', async (e) => {
      s.layoutVariation = e.target.value;
      await persistDraft('LAYOUT VARIATION SAVED');
    });

    mount.querySelectorAll('[data-sec-enable]').forEach((chk) => {
      chk.addEventListener('change', async () => {
        s.enabledSections[chk.getAttribute('data-sec-enable')] = chk.checked;
        await persistDraft('SECTION VISIBILITY UPDATED');
      });
    });

    mount.querySelectorAll('[data-sec-move]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const [iS, dS] = btn.getAttribute('data-sec-move').split(',');
        const i = parseInt(iS, 10), sw = i + parseInt(dS, 10);
        if (sw < 0 || sw >= s.sectionOrder.length) return;
        const [mv] = s.sectionOrder.splice(i, 1);
        s.sectionOrder.splice(sw, 0, mv);
        await persistDraft('SECTION ORDER UPDATED');
        renderAppearanceTab(mount);
      });
    });

    async function downloadJson(includeMedia) {
      CyberUI.showToast(includeMedia ? 'PACKAGING MEDIA & CONFIG...' : 'PREPARING JSON...');
      const bundle = await ArchiveStore.exportBackupBundle(includeMedia);
      const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = includeMedia ? `bhavya-archive-full-${Date.now()}.json` : `bhavya-archive-config-${Date.now()}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      CyberUI.showToast('BACKUP DOWNLOADED');
    }

    document.getElementById('btn-export-full').addEventListener('click', () => downloadJson(true));
    document.getElementById('btn-export-meta').addEventListener('click', () => downloadJson(false));

    document.getElementById('inp-import-json').addEventListener('change', async (e) => {
      const f = e.target.files[0];
      if (!f) return;
      try {
        const text = await f.text();
        const obj = JSON.parse(text);
        draft = await ArchiveStore.importBackupBundle(obj);
        await refreshStatusPill();
        CyberUI.showToast('BACKUP IMPORTED INTO DRAFT');
        renderAppearanceTab(mount);
      } catch (err) {
        CyberUI.showToast('INVALID BACKUP FILE');
      }
    });

    document.getElementById('btn-factory-reset').addEventListener('click', async () => {
      if (!confirm('Reset current DRAFT to clean default placeholders? Published site stays untouched until you Publish.')) return;
      draft = ArchiveStore.createDefaultState();
      await persistDraft('DRAFT RESET TO INITIAL DEFAULTS');
      renderAppearanceTab(mount);
    });
  }

  /* ========================================================================
     GLOBAL DRAFT / PUBLISH / CANCEL / RESTORE BINDINGS
     ======================================================================== */
  async function bootOwnerConsole() {
    CyberUI.initInteractiveGrid();
    draft = await ArchiveStore.getDraftState();
    CyberUI.applyDesignSettings(draft);
    await refreshStatusPill();

    document.querySelectorAll('#owner-tabs-bar [data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.getAttribute('data-tab')));
    });

    document.getElementById('btn-publish-draft').addEventListener('click', async () => {
      await ArchiveStore.publishDraft();
      draft = await ArchiveStore.getDraftState();
      await refreshStatusPill();
      CyberUI.showToast('PUBLISHED LIVE TO PORTFOLIO & GALLERY');
    });

    document.getElementById('btn-cancel-draft').addEventListener('click', async () => {
      if (!confirm('Discard all unpublished draft changes and revert to currently published site?')) return;
      draft = await ArchiveStore.discardDraft();
      await refreshStatusPill();
      await renderCurrentTab();
      CyberUI.showToast('UNSAVED DRAFT CHANGES CANCELLED');
    });

    document.getElementById('btn-restore-prev').addEventListener('click', async () => {
      const restored = await ArchiveStore.restorePrevious();
      if (!restored) {
        CyberUI.showToast('NO PREVIOUS PUBLISHED SNAPSHOT YET');
        return;
      }
      draft = restored;
      await refreshStatusPill();
      await renderCurrentTab();
      CyberUI.showToast('RESTORED PREVIOUS SNAPSHOT TO DRAFT (CLICK PUBLISH TO GO LIVE)');
    });

    await renderCurrentTab();
  }

  window.addEventListener('DOMContentLoaded', bootOwnerConsole);
})();
