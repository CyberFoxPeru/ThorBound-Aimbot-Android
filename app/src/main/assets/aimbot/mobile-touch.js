(() => {
  if (globalThis.__reaMobileTouchInstalled) return;
  globalThis.__reaMobileTouchInstalled = true;

  const style = document.createElement('style');
  style.id = 'rea-mobile-touch-style';
  style.textContent = `
    #rea-gui-show, #rea-gui-hide {
      display: none !important;
    }

    #rea-dragon-aim-panel {
      left: 8px !important;
      right: auto !important;
      top: 8px !important;
      bottom: auto !important;
      width: 224px !important;
      max-width: calc(100vw - 16px) !important;
      max-height: calc(100vh - 60px) !important;
      padding: 8px 9px 10px !important;
      border-radius: 14px !important;
      border: 1px solid rgba(90, 152, 184, 0.45) !important;
      background: rgba(8, 17, 26, 0.94) !important;
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      box-shadow: 0 10px 28px rgba(0, 0, 0, 0.62) !important;
      font-family: system-ui, -apple-system, Roboto, Arial, sans-serif !important;
      font-size: 11.5px !important;
      line-height: 1.35 !important;
      -webkit-overflow-scrolling: touch;
      touch-action: pan-y;
      box-sizing: border-box !important;
      overflow-x: hidden !important;
    }

    #rea-dragon-aim-panel * {
      box-sizing: border-box;
    }

    #rea-mobile-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      padding-bottom: 6px;
      margin-bottom: 6px;
      border-bottom: 1px solid rgba(72, 117, 138, 0.4);
      user-select: none;
      touch-action: none;
    }

    #rea-mobile-header-title {
      display: flex;
      align-items: center;
      gap: 5px;
      min-width: 0;
      flex: 1;
      font-weight: 800;
      font-size: 12px;
      letter-spacing: 0.4px;
      color: #6affac;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    #rea-mobile-close {
      width: 26px;
      height: 26px;
      min-height: 26px !important;
      padding: 0 !important;
      border-radius: 8px;
      border: 1px solid rgba(105, 149, 172, 0.45);
      background: rgba(24, 46, 61, 0.9);
      color: #d7eefb;
      font-size: 13px !important;
      font-weight: 700;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    #rea-dragon-aim-panel select,
    #rea-dragon-aim-panel input[type="number"] {
      min-height: 32px !important;
      border-radius: 8px !important;
      border: 1px solid rgba(83, 128, 152, 0.55) !important;
      background: rgba(18, 37, 50, 0.96) !important;
      color: #f0f9ff !important;
      font-size: 11.5px !important;
      padding: 4px 8px !important;
    }

    #rea-dragon-aim-panel button {
      min-height: 32px !important;
      border-radius: 8px !important;
      font-size: 11px !important;
      font-weight: 700 !important;
      transition: transform 0.08s ease, opacity 0.15s ease;
    }

    #rea-dragon-aim-panel button:active {
      transform: scale(0.96);
    }

    #rea-dragon-aim-panel input[type="checkbox"] {
      width: 16px;
      height: 16px;
      vertical-align: middle;
      accent-color: #36d687;
      margin-right: 5px;
    }

    #rea-wind-clock {
      width: 46px !important;
      height: 46px !important;
    }

    #rea-wind-readout {
      font-size: 11px !important;
      line-height: 1.25 !important;
    }

    #rea-mobile-hero {
      background: linear-gradient(135deg, rgba(16, 44, 58, 0.95), rgba(11, 29, 41, 0.95));
      border: 1px solid rgba(88, 168, 146, 0.45);
      border-radius: 10px;
      padding: 7px 8px;
      margin: 5px 0 6px;
    }

    #rea-mobile-hero-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 6px;
      margin-bottom: 6px;
    }

    .rea-kpi {
      background: rgba(7, 17, 25, 0.72);
      border: 1px solid rgba(72, 117, 138, 0.35);
      border-radius: 8px;
      padding: 4px 6px;
      text-align: center;
    }

    .rea-kpi-label {
      font-size: 9px;
      font-weight: 700;
      letter-spacing: 0.5px;
      color: #8cb2c7;
      text-transform: uppercase;
    }

    .rea-kpi-val {
      font-size: 14px;
      font-weight: 800;
      color: #6affac;
      line-height: 1.2;
    }

    .rea-kpi-val.power {
      color: #7ee8fa;
    }

    .rea-kpi-sub {
      font-size: 9.5px;
      color: #b7d7e8;
    }

    .rea-gauge-wrap {
      position: relative;
      height: 10px;
      border-radius: 5px;
      background: rgba(4, 12, 18, 0.9);
      border: 1px solid rgba(90, 135, 158, 0.45);
      overflow: hidden;
    }

    .rea-gauge-fill {
      height: 100%;
      width: 0%;
      background: linear-gradient(90deg, #32c47d, #6affac);
      transition: width 0.12s ease;
    }

    .rea-gauge-fill.estimate {
      background: linear-gradient(90deg, #d99b26, #ffd66b);
    }

    .rea-gauge-ticks {
      position: absolute;
      inset: 0;
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      pointer-events: none;
    }

    .rea-gauge-ticks span {
      border-right: 1px solid rgba(255, 255, 255, 0.32);
    }

    .rea-gauge-ticks span:last-child {
      border-right: none;
    }

    .rea-gauge-labels {
      display: flex;
      justify-content: space-between;
      font-size: 8.5px;
      color: #86adc2;
      margin-top: 2px;
      padding: 0 1px;
    }

    #rea-aduka-auto-status {
      font-size: 10.5px !important;
      padding: 5px 7px !important;
      border-radius: 8px !important;
      margin-bottom: 6px !important;
    }

    #rea-angle-down, #rea-angle-up {
      min-width: 34px !important;
      background: #1d3c4e !important;
      color: #ffffff !important;
      border: 1px solid #4d7890 !important;
      padding: 0 6px !important;
    }

    #rea-angle-input {
      flex: 1;
      min-width: 54px !important;
      text-align: center;
    }

    #rea-advanced-toggle {
      width: 100%;
      margin: 4px 0 4px;
      padding: 5px 8px !important;
      background: rgba(22, 44, 58, 0.85) !important;
      color: #9ed8f0 !important;
      border: 1px solid rgba(82, 126, 150, 0.45) !important;
      text-align: left;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    #rea-advanced-body {
      padding: 4px 2px 2px;
    }

    #rea-advanced-body.collapsed {
      display: none !important;
    }

    /* Top-right floating tactical Mini-HUD (clear of center wind circle & far-right turn timer) */
    #rea-mobile-hud {
      position: fixed;
      top: 6px;
      right: 76px;
      z-index: 2147483647;
      display: none;
      flex-direction: column;
      gap: 3px;
      padding: 5px 10px 6px;
      border-radius: 12px;
      background: rgba(8, 17, 26, 0.9);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      border: 1px solid rgba(90, 156, 186, 0.55);
      color: #edfaff;
      font: 700 11.5px/1.2 system-ui, -apple-system, Roboto, Arial, sans-serif;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.5);
      pointer-events: auto;
      user-select: none;
      max-width: calc(100vw - 170px);
    }

    #rea-mobile-hud-row {
      display: flex;
      align-items: center;
      gap: 7px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    #rea-mobile-hud-gauge {
      position: relative;
      height: 5px;
      border-radius: 3px;
      background: rgba(255, 255, 255, 0.14);
      overflow: hidden;
    }

    #rea-mobile-hud-gauge-fill {
      height: 100%;
      width: 0%;
      background: linear-gradient(90deg, #32c47d, #6affac);
      transition: width 0.12s ease;
    }

    /* Bottom-left touch action dock (clear of power bar, right arrows & Cambiar Server) */
    #rea-mobile-bar {
      position: fixed;
      left: 6px;
      bottom: 6px;
      z-index: 2147483647;
      display: flex;
      align-items: center;
      gap: 5px;
      pointer-events: auto;
      user-select: none;
      max-width: calc(100vw - 12px);
      flex-wrap: nowrap;
    }

    .rea-mbtn {
      min-height: 34px;
      padding: 0 11px;
      border-radius: 17px;
      border: 1px solid rgba(92, 146, 174, 0.65);
      background: rgba(10, 23, 34, 0.93);
      backdrop-filter: blur(6px);
      -webkit-backdrop-filter: blur(6px);
      color: #ebf8ff;
      font: 800 11px/1 system-ui, -apple-system, Roboto, Arial, sans-serif;
      letter-spacing: 0.3px;
      box-shadow: 0 3px 12px rgba(0, 0, 0, 0.5);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      white-space: nowrap;
      touch-action: manipulation;
    }

    .rea-mbtn:active {
      transform: scale(0.94);
    }

    .rea-mbtn-aim {
      color: #6affac;
      border-color: rgba(74, 173, 126, 0.8);
    }

    .rea-mbtn-aim.open {
      background: rgba(24, 62, 78, 0.95);
      color: #ffffff;
    }

    .rea-mbtn-fire {
      background: linear-gradient(135deg, #1b8c52, #25a864);
      border-color: #6affac;
      color: #ffffff;
      padding: 0 13px;
    }

    .rea-mbtn-fire.waiting {
      background: rgba(26, 54, 46, 0.86);
      border-color: rgba(88, 135, 114, 0.55);
      color: #9ec4b2;
    }

    .rea-mbtn-bunge {
      border-color: #e69538;
      color: #ffd166;
    }

    .rea-mbtn-lines-off {
      opacity: 0.65;
      color: #9cb8c7;
    }

    /* Tablet breakpoint: wider panel & larger touch controls */
    @media (min-width: 901px) and (min-height: 521px) {
      #rea-dragon-aim-panel {
        width: 268px !important;
        max-height: calc(100vh - 76px) !important;
        padding: 10px 12px 12px !important;
        font-size: 13px !important;
        border-radius: 16px !important;
      }

      #rea-mobile-header-title {
        font-size: 13.5px;
      }

      #rea-mobile-close {
        width: 30px;
        height: 30px;
        min-height: 30px !important;
      }

      #rea-dragon-aim-panel select,
      #rea-dragon-aim-panel input[type="number"],
      #rea-dragon-aim-panel button {
        min-height: 38px !important;
        font-size: 12.5px !important;
      }

      #rea-wind-clock {
        width: 56px !important;
        height: 56px !important;
      }

      .rea-kpi-val {
        font-size: 16px;
      }

      #rea-mobile-hud {
        top: 10px;
        right: 92px;
        padding: 7px 14px 8px;
        font-size: 13px;
        border-radius: 14px;
      }

      #rea-mobile-bar {
        left: 12px;
        bottom: 12px;
        gap: 8px;
      }

      .rea-mbtn {
        min-height: 40px;
        padding: 0 15px;
        border-radius: 20px;
        font-size: 12.5px;
      }
    }

    /* Very short phone screens in landscape */
    @media (max-height: 400px) {
      #rea-dragon-aim-panel {
        top: 4px !important;
        left: 6px !important;
        max-height: calc(100vh - 50px) !important;
        padding: 6px 8px !important;
      }

      .rea-mbtn {
        min-height: 31px;
        padding: 0 9px;
        font-size: 10.5px;
      }

      #rea-mobile-hud {
        top: 4px;
        right: 66px;
        padding: 4px 8px 5px;
        font-size: 10.5px;
      }
    }
  `;
  document.documentElement.append(style);

  let autoCollapsedOnce = false;
  let advancedCollapsed = true;

  function stopBubble(el) {
    for (const ev of ['touchstart', 'touchend', 'pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click']) {
      el.addEventListener(ev, (e) => e.stopPropagation(), { passive: true });
    }
  }

  function cleanDesktopLabels(panel) {
    const targetMode = document.getElementById('rea-target-mode');
    if (targetMode && !targetMode.dataset.mobileCleaned) {
      targetMode.dataset.mobileCleaned = '1';
      for (const opt of targetMode.options) {
        if (opt.value === 'manual') opt.textContent = 'Objetivo: Manual (toca enemigo)';
        if (opt.value === 'lowhp') opt.textContent = 'Auto: Menos HP';
        if (opt.value === 'nearest') opt.textContent = 'Auto: Más cercano';
      }
    }
    const arcMode = document.getElementById('rea-arc-mode');
    if (arcMode && !arcMode.dataset.mobileCleaned) {
      arcMode.dataset.mobileCleaned = '1';
      for (const opt of arcMode.options) {
        if (opt.value === 'auto') opt.textContent = 'Modo: Automático';
        if (opt.value === 'high') opt.textContent = 'Modo: Tiro alto';
        if (opt.value === 'gp70') opt.textContent = 'Modo: Bonus GP (≥ 70°)';
        if (opt.value === 'fixed') opt.textContent = 'Modo: Ángulo fijo';
        if (opt.value === 'bunge') opt.textContent = 'Modo: Bunge / Cavar';
      }
    }

    // Hide PC-only keyboard labels and redundant desktop fire/apply buttons
    for (const el of panel.querySelectorAll('div, label')) {
      if (el.children.length > 1) continue;
      const txt = el.textContent || '';
      if (
        txt.includes('Tecla disparo:') ||
        txt.includes('Atajos: F2') ||
        txt.includes('Cian: dirección')
      ) {
        el.style.display = 'none';
      }
    }
  }

  function enhancePanelStructure(panel, aim) {
    if (panel.dataset.mobileEnhanced === '1') return;
    panel.dataset.mobileEnhanced = '1';

    // Replace raw title with a clean draggable Android header bar + close button
    const origTitle = panel.firstElementChild;
    const header = document.createElement('div');
    header.id = 'rea-mobile-header';

    const titleWrap = document.createElement('div');
    titleWrap.id = 'rea-mobile-header-title';
    const grip = document.createElement('span');
    grip.textContent = '⋮⋮';
    grip.style.color = '#6e9bb2';
    grip.style.fontSize = '11px';

    if (origTitle) {
      origTitle.style.fontSize = 'inherit';
      origTitle.style.color = 'inherit';
      origTitle.style.margin = '0';
      origTitle.style.overflow = 'hidden';
      origTitle.style.textOverflow = 'ellipsis';
      titleWrap.append(grip, origTitle);
    }

    const closeBtn = document.createElement('button');
    closeBtn.id = 'rea-mobile-close';
    closeBtn.type = 'button';
    closeBtn.textContent = '✕';
    closeBtn.setAttribute('aria-label', 'Cerrar panel');
    closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      aim.setGuiHidden(true);
    });

    header.append(titleWrap, closeBtn);
    panel.prepend(header);

    // Touch drag on the header (clamped so it never overlaps the bottom dock)
    let drag = null;
    header.addEventListener('touchstart', (e) => {
      if (e.target === closeBtn || e.touches.length !== 1) return;
      const t = e.touches[0];
      const r = panel.getBoundingClientRect();
      drag = { dx: t.clientX - r.left, dy: t.clientY - r.top };
      panel.style.opacity = '0.94';
    }, { passive: true });

    window.addEventListener('touchmove', (e) => {
      if (!drag || e.touches.length !== 1) return;
      const t = e.touches[0];
      const r = panel.getBoundingClientRect();
      const w = r.width || 224;
      const maxH = Math.min(r.height || 180, innerHeight - 60);
      const left = Math.max(6, Math.min(innerWidth - w - 6, t.clientX - drag.dx));
      const top = Math.max(6, Math.min(Math.max(6, innerHeight - maxH - 52), t.clientY - drag.dy));
      panel.style.setProperty('right', 'auto', 'important');
      panel.style.setProperty('bottom', 'auto', 'important');
      panel.style.setProperty('left', Math.round(left) + 'px', 'important');
      panel.style.setProperty('top', Math.round(top) + 'px', 'important');
    }, { passive: true });

    window.addEventListener('touchend', () => {
      if (!drag) return;
      drag = null;
      panel.style.opacity = '';
      const r = panel.getBoundingClientRect();
      try {
        localStorage.setItem('__reaAimPanelPos_v1', JSON.stringify({ left: Math.round(r.left), top: Math.round(r.top) }));
      } catch {}
    }, { passive: true });

    // Insert Android Angle + Power Hero Card inside #rea-battle-box
    const battleBox = document.getElementById('rea-battle-box');
    const autoStatus = document.getElementById('rea-aduka-auto-status');
    if (battleBox && autoStatus && !document.getElementById('rea-mobile-hero')) {
      const hero = document.createElement('div');
      hero.id = 'rea-mobile-hero';
      hero.innerHTML = `
        <div id="rea-mobile-hero-grid">
          <div class="rea-kpi">
            <div class="rea-kpi-label">Ángulo</div>
            <div class="rea-kpi-val" id="rea-kpi-angle">--°</div>
            <div class="rea-kpi-sub" id="rea-kpi-dir">Esperando</div>
          </div>
          <div class="rea-kpi">
            <div class="rea-kpi-label">Potencia</div>
            <div class="rea-kpi-val power" id="rea-kpi-power">--</div>
            <div class="rea-kpi-sub" id="rea-kpi-bars">0.00 barras</div>
          </div>
        </div>
        <div class="rea-gauge-wrap">
          <div class="rea-gauge-fill" id="rea-kpi-gauge"></div>
          <div class="rea-gauge-ticks"><span></span><span></span><span></span><span></span></div>
        </div>
        <div class="rea-gauge-labels"><span>0</span><span>1</span><span>2</span><span>3</span><span>4</span></div>
      `;
      battleBox.insertBefore(hero, autoStatus);
    }

    // Group secondary desktop settings into a clean collapsible "Más opciones" drawer
    const clearance = document.getElementById('rea-terrain-clearance')?.closest('label');
    const longArc = document.getElementById('rea-long-arc')?.closest('label');
    const autoAdj = document.getElementById('rea-aduka-auto-adjust')?.closest('label');
    const extraBox = document.getElementById('rea-extra-controls');
    const applyBtn = document.getElementById('rea-aduka-apply');
    const fireBtn = document.getElementById('rea-aduka-fire');

    if (applyBtn) applyBtn.textContent = 'APLICAR ÁNGULO Y FUERZA';
    if (fireBtn) fireBtn.style.display = 'none'; // Bottom dock has dedicated DISPARAR button

    if (battleBox && !document.getElementById('rea-advanced-toggle')) {
      const advToggle = document.createElement('button');
      advToggle.id = 'rea-advanced-toggle';
      advToggle.type = 'button';
      advToggle.innerHTML = '<span>⚙ Más opciones</span><span id="rea-adv-arrow">▸</span>';

      const advBody = document.createElement('div');
      advBody.id = 'rea-advanced-body';
      advBody.className = 'collapsed';

      for (const node of [clearance, longArc, autoAdj]) {
        if (node) advBody.append(node);
      }

      advToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        advancedCollapsed = !advancedCollapsed;
        advBody.classList.toggle('collapsed', advancedCollapsed);
        const arrow = document.getElementById('rea-adv-arrow');
        if (arrow) arrow.textContent = advancedCollapsed ? '▸' : '▾';
        if (extraBox) extraBox.style.display = advancedCollapsed ? 'none' : 'block';
      });

      battleBox.append(advToggle, advBody);
      if (extraBox) extraBox.style.display = 'none';
    }
  }

  function setupMobileUI() {
    const panel = document.getElementById('rea-dragon-aim-panel');
    const aim = globalThis.__reaDragonAim;
    if (!panel || !aim) return;

    enhancePanelStructure(panel, aim);
    cleanDesktopLabels(panel);

    // Top-right Mini-HUD Pill
    let hud = document.getElementById('rea-mobile-hud');
    if (!hud) {
      hud = document.createElement('div');
      hud.id = 'rea-mobile-hud';
      hud.innerHTML = `
        <div id="rea-mobile-hud-row"></div>
        <div id="rea-mobile-hud-gauge"><div id="rea-mobile-hud-gauge-fill"></div></div>
      `;
      stopBubble(hud);
      hud.addEventListener('click', (e) => {
        e.stopPropagation();
        const targetBtn = document.getElementById('rea-mbtn-target');
        if (targetBtn) targetBtn.click();
      });
      document.documentElement.append(hud);
    }

    // Bottom-left Mobile Action Dock
    let bar = document.getElementById('rea-mobile-bar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'rea-mobile-bar';
      stopBubble(bar);

      const toggleBtn = document.createElement('button');
      toggleBtn.id = 'rea-mbtn-toggle';
      toggleBtn.type = 'button';
      toggleBtn.className = 'rea-mbtn rea-mbtn-aim';
      toggleBtn.textContent = 'AIM';
      toggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        aim.setGuiHidden(!aim.guiHidden);
      });

      const targetBtn = document.createElement('button');
      targetBtn.id = 'rea-mbtn-target';
      targetBtn.type = 'button';
      targetBtn.className = 'rea-mbtn';
      targetBtn.textContent = 'OBJ';
      targetBtn.style.display = 'none';
      targetBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const d = globalThis.__reaDragonRenderer, p = d?.myPlayer;
        const enemies = (d?.smoke_players ?? []).filter(
          (t) => t && t !== p && (t.n === undefined || p?.n === undefined || t.n !== p.n) && t.is_alive && !t.is_teammate
        );
        if (!enemies.length) return;
        const idx = enemies.findIndex((t) => t.n === aim.targetNumber);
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
      modeBtn.type = 'button';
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

      const linesBtn = document.createElement('button');
      linesBtn.id = 'rea-mbtn-lines';
      linesBtn.type = 'button';
      linesBtn.className = 'rea-mbtn';
      linesBtn.textContent = 'LÍNEAS';
      linesBtn.style.display = 'none';
      linesBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        aim.hidden = !aim.hidden;
        if (aim.canvas) aim.canvas.style.display = aim.hidden ? 'none' : 'block';
      });

      const fireBtn = document.createElement('button');
      fireBtn.id = 'rea-mbtn-fire';
      fireBtn.type = 'button';
      fireBtn.className = 'rea-mbtn rea-mbtn-fire';
      fireBtn.textContent = 'DISPARAR';
      fireBtn.style.display = 'none';
      fireBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (typeof aim.fireAim === 'function') aim.fireAim(e, 'mobile-fab');
      });

      bar.append(toggleBtn, targetBtn, modeBtn, linesBtn, fireBtn);
      document.documentElement.append(bar);
    }

    const d = globalThis.__reaDragonRenderer;
    const p = d?.myPlayer;
    const g = globalThis.__reaDragonGame;
    const gameUi = document.getElementById('gameui');
    const gameUiVisible = !!(gameUi && gameUi.getClientRects().length > 0 && getComputedStyle(gameUi).display !== 'none');
    const inBattle = !!(p && p.is_alive && (globalThis.__reaDragonNetwork?.game || (g && !g.isGameOver && !g.destructed) || gameUiVisible));

    const extraBox = document.getElementById('rea-extra-controls');
    if (extraBox) {
      extraBox.style.display = (!inBattle || !advancedCollapsed) ? 'block' : 'none';
    }

    const targetBtn = document.getElementById('rea-mbtn-target');
    const modeBtn = document.getElementById('rea-mbtn-mode');
    const linesBtn = document.getElementById('rea-mbtn-lines');
    const fireBtn = document.getElementById('rea-mbtn-fire');
    const toggleBtn = document.getElementById('rea-mbtn-toggle');

    if (toggleBtn) {
      toggleBtn.textContent = aim.guiHidden ? 'AIM' : 'CERRAR';
      toggleBtn.classList.toggle('open', !aim.guiHidden);
    }

    if (inBattle && !autoCollapsedOnce) {
      autoCollapsedOnce = true;
      aim.setGuiHidden(true);
    } else if (!inBattle) {
      autoCollapsedOnce = false;
    }

    if (inBattle) {
      const enemies = (d?.smoke_players ?? []).filter(
        (t) => t && t !== p && (t.n === undefined || p.n === undefined || t.n !== p.n) && t.is_alive && !t.is_teammate
      );
      const tgtIdx = enemies.findIndex((t) => t.n === aim.targetNumber);
      const tgt = tgtIdx >= 0 ? enemies[tgtIdx] : enemies[0];
      const res = aim.autoResult;
      const sol = aim.last?.solution;
      const ready = !!(res?.ready || sol);
      const powerVal = Number.isFinite(res?.power) ? res.power : (Number.isFinite(sol?.power) ? sol.power : null);
      const angleVal = Number.isFinite(res?.displayAngle) ? res.displayAngle : (Number.isFinite(aim.last?.origin?.angle) ? (aim.last.origin.angle > 90 ? 180 - aim.last.origin.angle : aim.last.origin.angle) : null);
      const isEstimate = !!(res?.provisional || res?.guideEstimate || aim.last?.state === 'estimate');

      if (targetBtn) {
        targetBtn.style.display = 'inline-flex';
        targetBtn.textContent = enemies.length > 1 ? `OBJ ${(tgtIdx >= 0 ? tgtIdx : 0) + 1}/${enemies.length}` : 'OBJ';
      }
      if (modeBtn) {
        modeBtn.style.display = 'inline-flex';
        const m = aim.settings?.mode || 'auto';
        const labels = { auto: 'AUTO', high: 'ALTO', gp70: 'GP 70°', bunge: 'BUNGE', fixed: 'FIJO' };
        modeBtn.textContent = labels[m] || 'AUTO';
        modeBtn.classList.toggle('rea-mbtn-bunge', m === 'bunge');
      }
      if (linesBtn) {
        linesBtn.style.display = 'inline-flex';
        linesBtn.textContent = aim.hidden ? 'LÍNEAS OFF' : 'LÍNEAS';
        linesBtn.classList.toggle('rea-mbtn-lines-off', !!aim.hidden);
      }
      if (fireBtn) {
        fireBtn.style.display = 'inline-flex';
        const canFire = !!(res?.ready && p.isAiming);
        fireBtn.classList.toggle('waiting', !canFire);
      }

      // Keep panel Hero KPI + 4-bar visual power gauge synced
      const kpiAngle = document.getElementById('rea-kpi-angle');
      const kpiDir = document.getElementById('rea-kpi-dir');
      const kpiPower = document.getElementById('rea-kpi-power');
      const kpiBars = document.getElementById('rea-kpi-bars');
      const kpiGauge = document.getElementById('rea-kpi-gauge');
      if (kpiAngle && kpiPower && kpiBars && kpiGauge) {
        if (ready && powerVal !== null && angleVal !== null) {
          const pct = Math.max(0, Math.min(100, (powerVal / 400) * 100));
          kpiAngle.textContent = `${angleVal.toFixed(1)}°`;
          kpiDir.textContent = res?.look === 0 ? '← Izquierda' : res?.look === 1 ? 'Derecha →' : (isEstimate ? 'Estimado' : 'Exacto');
          kpiPower.textContent = `${Math.round(powerVal)}`;
          kpiBars.textContent = `${(powerVal / 100).toFixed(2)} barras`;
          kpiGauge.style.width = `${pct.toFixed(1)}%`;
          kpiGauge.classList.toggle('estimate', isEstimate);
        } else {
          kpiAngle.textContent = '--°';
          kpiDir.textContent = tgt ? 'Calculando…' : 'Sin objetivo';
          kpiPower.textContent = '--';
          kpiBars.textContent = '0.00 barras';
          kpiGauge.style.width = '0%';
          kpiGauge.classList.remove('estimate');
        }
      }

      // Clean desktop button text if updated by enable-aim-overlay.js
      const applyBtn = document.getElementById('rea-aduka-apply');
      if (applyBtn) {
        applyBtn.textContent = res?.ready ? 'APLICAR ÁNGULO Y FUERZA' : 'ESPERANDO CÁLCULO';
      }

      // Top-right tactical Mini-HUD
      const hudRow = document.getElementById('rea-mobile-hud-row');
      const hudFill = document.getElementById('rea-mobile-hud-gauge-fill');
      const windStr = `V:${d.wind_power ?? 0}`;
      const tgtName = tgt ? (tgt.name || ('J' + (tgt.n + 1))) : 'Sin objetivo';
      if (hudRow && hudFill) {
        if (ready && powerVal !== null && angleVal !== null) {
          const bars = (powerVal / 100).toFixed(2);
          const pct = Math.max(0, Math.min(100, (powerVal / 400) * 100));
          const pColor = isEstimate ? '#ffd66b' : '#6affac';
          hudRow.innerHTML =
            `<span style="color:#ffd166">${tgtName}</span>` +
            `<span style="color:#63879c">·</span>` +
            `<span style="color:${pColor}">${angleVal.toFixed(1)}°</span>` +
            `<span style="color:#63879c">·</span>` +
            `<span style="color:#7ee8fa">${Math.round(powerVal)} (${bars}b)</span>` +
            `<span style="color:#63879c">·</span>` +
            `<span style="color:#b8d4e3">${windStr}</span>`;
          hudFill.style.width = `${pct.toFixed(1)}%`;
          hudFill.style.background = isEstimate
            ? 'linear-gradient(90deg, #d99b26, #ffd66b)'
            : 'linear-gradient(90deg, #32c47d, #6affac)';
        } else {
          hudRow.innerHTML =
            `<span style="color:#ffd166">${tgtName}</span>` +
            `<span style="color:#63879c">·</span>` +
            `<span style="color:#ff9e80">${tgt ? 'Calculando…' : 'Buscando rival'}</span>` +
            `<span style="color:#63879c">·</span>` +
            `<span style="color:#b8d4e3">${windStr}</span>`;
          hudFill.style.width = '0%';
        }
      }
      hud.style.display = 'flex';
    } else {
      if (targetBtn) targetBtn.style.display = 'none';
      if (modeBtn) modeBtn.style.display = 'none';
      if (linesBtn) linesBtn.style.display = 'none';
      if (fireBtn) fireBtn.style.display = 'none';
      hud.style.display = 'none';
    }
  }

  setInterval(setupMobileUI, 250);
  setupMobileUI();
})();
