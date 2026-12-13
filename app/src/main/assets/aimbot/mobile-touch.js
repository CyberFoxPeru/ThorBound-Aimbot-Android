(() => {
  if (globalThis.__reaMobileTouchInstalled) return;
  globalThis.__reaMobileTouchInstalled = true;

  // Inject mobile-friendly CSS overrides
  const style = document.createElement('style');
  style.textContent = `
    #rea-dragon-aim-panel {
      width: 192px !important;
      max-height: calc(100vh - 54px) !important;
      padding: 7px 8px !important;
      font-size: 10.5px !important;
      border-radius: 10px !important;
      -webkit-overflow-scrolling: touch;
      touch-action: pan-y;
    }
    #rea-dragon-aim-panel select,
    #rea-dragon-aim-panel input[type="number"] {
      font-size: 11px !important;
      min-height: 24px;
    }
    #rea-dragon-aim-panel button {
      min-height: 26px;
      font-size: 10.5px !important;
    }
    #rea-gui-show, #rea-gui-hide {
      display: none !important;
    }
    #rea-mobile-hud {
      position: fixed;
      top: 6px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 2147483647;
      display: none;
      align-items: center;
      gap: 6px;
      padding: 4px 10px;
      border-radius: 18px;
      background: rgba(9, 18, 26, 0.88);
      border: 1px solid #3c677d;
      color: #edfaff;
      font: bold 11px/1.2 Arial, sans-serif;
      box-shadow: 0 3px 12px rgba(0,0,0,0.45);
      pointer-events: auto;
      white-space: nowrap;
      user-select: none;
    }
    #rea-mobile-bar {
      position: fixed;
      right: 8px;
      bottom: 8px;
      z-index: 2147483647;
      display: flex;
      gap: 6px;
      pointer-events: auto;
      user-select: none;
    }
    .rea-mbtn {
      padding: 7px 11px;
      border-radius: 18px;
      border: 1px solid #48758a;
      background: rgba(11, 25, 35, 0.92);
      color: #e9f7ff;
      font: bold 11px Arial, sans-serif;
      box-shadow: 0 2px 8px rgba(0,0,0,0.45);
      active-opacity: 0.8;
    }
    .rea-mbtn-aim { color: #6affac; border-color: #3f8a65; }
    .rea-mbtn-fire { background: rgba(24, 112, 66, 0.96); border-color: #4bd88e; color: #fff; }
    .rea-mbtn-bunge { border-color: #d9822b; color: #ffd166; }
  `;
  document.documentElement.append(style);

  let autoCollapsedOnce = false;

  function setupMobileUI() {
    const panel = document.getElementById('rea-dragon-aim-panel');
    const aim = globalThis.__reaDragonAim;
    if (!panel || !aim) return;

    // Hide PC-only keyboard labels inside panel (keep checkboxes & mobile controls)
    for (const div of panel.querySelectorAll('div, label')) {
      const txt = div.textContent || '';
      if (txt.includes('Tecla disparo:') || txt.includes('Atajos: F2')) {
        div.style.display = 'none';
      }
    }

    // Touch drag on title bar
    const title = panel.firstElementChild;
    if (title && !title.dataset.touchDragBound) {
      title.dataset.touchDragBound = '1';
      let drag = null;
      title.addEventListener('touchstart', (e) => {
        if (e.touches.length !== 1) return;
        const t = e.touches[0];
        const r = panel.getBoundingClientRect();
        drag = { dx: t.clientX - r.left, dy: t.clientY - r.top };
        panel.style.opacity = '0.93';
      }, { passive: true });
      window.addEventListener('touchmove', (e) => {
        if (!drag || e.touches.length !== 1) return;
        const t = e.touches[0];
        const r = panel.getBoundingClientRect();
        const w = r.width || 192, h = Math.min(r.height || 140, innerHeight - 16);
        const left = Math.max(4, Math.min(innerWidth - w - 4, t.clientX - drag.dx));
        const top = Math.max(4, Math.min(innerHeight - h - 4, t.clientY - drag.dy));
        panel.style.right = 'auto';
        panel.style.bottom = 'auto';
        panel.style.left = Math.round(left) + 'px';
        panel.style.top = Math.round(top) + 'px';
      }, { passive: true });
      window.addEventListener('touchend', () => {
        if (!drag) return;
        drag = null;
        panel.style.opacity = '';
        const r = panel.getBoundingClientRect();
        try { localStorage.setItem('__reaAimPanelPos_v1', JSON.stringify({ left: Math.round(r.left), top: Math.round(r.top) })); } catch {}
      }, { passive: true });
    }

    // Create Top Mini-HUD Pill (shows target, angle, power, wind even when panel is closed)
    let hud = document.getElementById('rea-mobile-hud');
    if (!hud) {
      hud = document.createElement('div');
      hud.id = 'rea-mobile-hud';
      document.documentElement.append(hud);
    }

    // Create Bottom-Right Mobile Action Bar (doesn't overlap weapon bar on bottom-left)
    let bar = document.getElementById('rea-mobile-bar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'rea-mobile-bar';

      const targetBtn = document.createElement('button');
      targetBtn.id = 'rea-mbtn-target';
      targetBtn.className = 'rea-mbtn';
      targetBtn.textContent = 'OBJETIVO';
      targetBtn.style.display = 'none';
      targetBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const d = globalThis.__reaDragonRenderer, p = d?.myPlayer;
        const enemies = (d?.smoke_players ?? []).filter(t => t !== p && t.is_alive && !t.is_teammate);
        if (!enemies.length) return;
        const idx = enemies.findIndex(t => t.n === aim.targetNumber);
        const next = enemies[(idx + 1) % enemies.length];
        aim.targetNumber = next.n;
        const sel = panel.querySelector('select');
        if (sel) sel.value = String(next.n);
        aim.autoSignature = '';
        aim.lastCompute = 0;
        aim.lastSearch = -Infinity;
      });

      const modeBtn = document.createElement('button');
      modeBtn.id = 'rea-mbtn-mode';
      modeBtn.className = 'rea-mbtn';
      modeBtn.textContent = 'AUTO';
      modeBtn.style.display = 'none';
      modeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const modeSel = document.getElementById('rea-arc-mode');
        if (!modeSel) return;
        const order = ['auto', 'high', 'gp70', 'bunge'];
        const next = order[(order.indexOf(modeSel.value) + 1) % order.length];
        modeSel.value = next;
        modeSel.dispatchEvent(new Event('change', { bubbles: true }));
      });

      const fireBtn = document.createElement('button');
      fireBtn.id = 'rea-mbtn-fire';
      fireBtn.className = 'rea-mbtn rea-mbtn-fire';
      fireBtn.textContent = 'DISPARAR';
      fireBtn.style.display = 'none';
      fireBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        document.getElementById('rea-aduka-fire')?.click();
      });

      const toggleBtn = document.createElement('button');
      toggleBtn.id = 'rea-mbtn-toggle';
      toggleBtn.className = 'rea-mbtn rea-mbtn-aim';
      toggleBtn.textContent = 'PANEL';
      toggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        aim.setGuiHidden(!aim.guiHidden);
      });

      bar.append(targetBtn, modeBtn, fireBtn, toggleBtn);
      document.documentElement.append(bar);
    }

    // Live sync HUD + mobile buttons
    const d = globalThis.__reaDragonRenderer;
    const p = d?.myPlayer;
    const inBattle = !!(globalThis.__reaDragonNetwork?.game && p && p.is_alive);

    const targetBtn = document.getElementById('rea-mbtn-target');
    const modeBtn = document.getElementById('rea-mbtn-mode');
    const fireBtn = document.getElementById('rea-mbtn-fire');
    const toggleBtn = document.getElementById('rea-mbtn-toggle');

    if (targetBtn) targetBtn.style.display = inBattle ? 'inline-block' : 'none';
    if (modeBtn) {
      modeBtn.style.display = inBattle ? 'inline-block' : 'none';
      const m = aim.settings?.mode || 'auto';
      const labels = { auto: 'AUTO', high: 'ALTO', gp70: 'GP 70°', bunge: 'BUNGE', fixed: 'FIJO' };
      modeBtn.textContent = labels[m] || 'AUTO';
      modeBtn.classList.toggle('rea-mbtn-bunge', m === 'bunge');
    }
    if (fireBtn) fireBtn.style.display = inBattle ? 'inline-block' : 'none';
    if (toggleBtn) toggleBtn.textContent = aim.guiHidden ? 'ABRIR AIM' : 'OCULTAR';

    // Auto-collapse big panel once when entering battle so the mobile screen stays clean
    if (inBattle && !autoCollapsedOnce) {
      autoCollapsedOnce = true;
      aim.setGuiHidden(true);
    } else if (!inBattle) {
      autoCollapsedOnce = false;
    }

    if (inBattle) {
      const enemies = (d?.smoke_players ?? []).filter(t => t !== p && t.is_alive && !t.is_teammate);
      const tgt = enemies.find(t => t.n === aim.targetNumber) || enemies[0];
      const res = aim.autoResult;
      const windStr = `V:${d.wind_power ?? 0}`;
      const tgtName = tgt ? (tgt.name || ('J' + (tgt.n + 1))) : 'Sin objetivo';
      if (res?.ready) {
        hud.innerHTML = `<span style="color:#ffd166">${tgtName}</span> · <span style="color:#6affac">${res.displayAngle.toFixed(1)}°</span> · <span style="color:#7ee8fa">F:${res.power}</span> · <span style="color:#b8d4e3">${windStr}</span>`;
      } else {
        hud.innerHTML = `<span style="color:#ffd166">${tgtName}</span> · <span style="color:#ff9e80">Calculando…</span> · <span style="color:#b8d4e3">${windStr}</span>`;
      }
      hud.style.display = 'flex';
    } else {
      hud.style.display = 'none';
    }
  }

  setInterval(setupMobileUI, 350);
  setupMobileUI();
})();
