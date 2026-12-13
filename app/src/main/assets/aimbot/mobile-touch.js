(() => {
  if (globalThis.__reaMobileTouchInstalled) return;
  globalThis.__reaMobileTouchInstalled = true;

  const style = document.createElement('style');
  style.id = 'rea-mobile-touch-style';
  style.textContent = `
    #rea-gui-show, #rea-gui-hide, .rea-desktop-only {
      display: none !important;
    }

    /* Left-side vertical quick action rail (clear of top wind, bottom weapons/power bar & panel) */
    #rea-mobile-bar {
      position: fixed;
      top: 8px;
      left: 6px;
      bottom: auto;
      z-index: 2147483647;
      display: flex;
      flex-direction: column;
      align-items: stretch;
      gap: 5px;
      width: 68px;
      pointer-events: auto;
      user-select: none;
    }

    .rea-mbtn {
      width: 100%;
      min-height: 29px;
      padding: 0 6px;
      border-radius: 10px;
      border: 1px solid rgba(92, 146, 174, 0.65);
      background: rgba(9, 21, 31, 0.93);
      backdrop-filter: blur(6px);
      -webkit-backdrop-filter: blur(6px);
      color: #ebf8ff;
      font: 800 10px/1 system-ui, -apple-system, Roboto, Arial, sans-serif;
      letter-spacing: 0.25px;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.5);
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
      border-color: rgba(74, 173, 126, 0.85);
    }

    .rea-mbtn-aim.open {
      background: rgba(24, 62, 78, 0.96);
      color: #ffffff;
    }

    .rea-mbtn-fire {
      background: linear-gradient(135deg, #1b8c52, #25a864);
      border-color: #6affac;
      color: #ffffff;
      padding: 0 6px;
    }

    .rea-mbtn-fire.waiting {
      background: rgba(24, 50, 42, 0.88);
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

    /* Top-right floating tactical Mini-HUD (hidden automatically while panel is open to prevent overlap) */
    #rea-mobile-hud {
      position: fixed;
      top: 4px;
      right: 64px;
      z-index: 2147483647;
      display: none;
      flex-direction: column;
      gap: 2px;
      padding: 4px 9px 5px;
      border-radius: 11px;
      background: rgba(8, 17, 26, 0.91);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      border: 1px solid rgba(90, 156, 186, 0.55);
      color: #edfaff;
      font: 700 10.5px/1.2 system-ui, -apple-system, Roboto, Arial, sans-serif;
      box-shadow: 0 3px 14px rgba(0, 0, 0, 0.5);
      pointer-events: auto;
      user-select: none;
      max-width: calc(100vw - 260px);
    }

    #rea-mobile-hud-row {
      display: flex;
      align-items: center;
      gap: 6px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    #rea-mobile-hud-gauge {
      position: relative;
      height: 4px;
      border-radius: 2px;
      background: rgba(255, 255, 255, 0.14);
      overflow: hidden;
    }

    #rea-mobile-hud-gauge-fill {
      height: 100%;
      width: 0%;
      background: linear-gradient(90deg, #32c47d, #6affac);
      transition: width 0.12s ease;
    }

    /* Compact Landscape Panel anchored beside the left rail — all options visible at once */
    #rea-dragon-aim-panel {
      left: 80px !important;
      right: auto !important;
      top: 8px !important;
      bottom: auto !important;
      width: 248px !important;
      max-width: calc(100vw - 88px) !important;
      max-height: calc(100vh - 16px) !important;
      padding: 6px 8px 7px !important;
      border-radius: 12px !important;
      border: 1px solid rgba(90, 152, 184, 0.5) !important;
      background: rgba(8, 17, 26, 0.94) !important;
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      box-shadow: 0 8px 26px rgba(0, 0, 0, 0.65) !important;
      font-family: system-ui, -apple-system, Roboto, Arial, sans-serif !important;
      font-size: 10.5px !important;
      line-height: 1.25 !important;
      -webkit-overflow-scrolling: touch;
      touch-action: pan-y;
      box-sizing: border-box !important;
      overflow-x: hidden !important;
      overflow-y: auto !important;
    }

    #rea-dragon-aim-panel.rea-in-battle {
      width: min(500px, calc(100vw - 88px)) !important;
    }

    #rea-dragon-aim-panel * {
      box-sizing: border-box;
    }

    #rea-mobile-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      padding-bottom: 5px;
      margin-bottom: 5px;
      border-bottom: 1px solid rgba(72, 117, 138, 0.42);
      user-select: none;
      touch-action: none;
    }

    #rea-mobile-header-title {
      display: flex;
      align-items: center;
      gap: 4px;
      min-width: 0;
      flex: 1;
      font-weight: 800;
      font-size: 11px;
      letter-spacing: 0.35px;
      color: #6affac;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    #rea-header-wind {
      display: none;
      align-items: center;
      gap: 5px;
      flex-shrink: 0;
      padding: 1px 6px 1px 3px;
      border-radius: 8px;
      background: rgba(15, 34, 46, 0.85);
      border: 1px solid rgba(78, 134, 158, 0.4);
    }

    #rea-dragon-aim-panel.rea-in-battle #rea-header-wind {
      display: inline-flex;
    }

    #rea-wind-clock {
      width: 24px !important;
      height: 24px !important;
      flex-shrink: 0 !important;
    }

    #rea-wind-readout {
      font-size: 9.5px !important;
      line-height: 1.15 !important;
      color: #98ecff !important;
      white-space: nowrap !important;
      max-width: 140px;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    #rea-header-actions {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      flex-shrink: 0;
    }

    #rea-header-lines-slot > button {
      float: none !important;
      margin: 0 !important;
      min-height: 24px !important;
      padding: 0 7px !important;
      font-size: 9.5px !important;
      border-radius: 7px !important;
      background: rgba(24, 52, 68, 0.92) !important;
      border: 1px solid rgba(90, 140, 165, 0.55) !important;
      color: #dff4ff !important;
    }

    #rea-mobile-close {
      width: 24px;
      height: 24px;
      min-height: 24px !important;
      padding: 0 !important;
      border-radius: 7px !important;
      border: 1px solid rgba(105, 149, 172, 0.48) !important;
      background: rgba(24, 46, 61, 0.92) !important;
      color: #d7eefb !important;
      font-size: 12px !important;
      font-weight: 700 !important;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    /* Two-column landscape battle layout */
    #rea-battle-grid {
      display: grid;
      grid-template-columns: minmax(0, 1.03fr) minmax(0, 0.97fr);
      gap: 7px;
      align-items: start;
    }

    @media (max-width: 470px) {
      #rea-battle-grid {
        grid-template-columns: 1fr;
        gap: 5px;
      }
    }

    #rea-col-left,
    #rea-col-right {
      display: flex;
      flex-direction: column;
      gap: 4px;
      min-width: 0;
    }

    #rea-target-row {
      display: grid;
      grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
      gap: 4px;
    }

    #rea-target-row select {
      margin: 0 !important;
      width: 100% !important;
    }

    #rea-dragon-aim-panel select,
    #rea-dragon-aim-panel input[type="number"] {
      min-height: 25px !important;
      height: 25px !important;
      border-radius: 6px !important;
      border: 1px solid rgba(83, 128, 152, 0.55) !important;
      background: rgba(18, 37, 50, 0.96) !important;
      color: #f0f9ff !important;
      font-size: 10.5px !important;
      padding: 2px 5px !important;
    }

    #rea-dragon-aim-panel button {
      min-height: 25px !important;
      border-radius: 6px !important;
      font-size: 10px !important;
      font-weight: 700 !important;
      padding: 2px 6px !important;
      transition: transform 0.08s ease, opacity 0.15s ease;
    }

    #rea-dragon-aim-panel button:active {
      transform: scale(0.96);
    }

    #rea-dragon-aim-panel input[type="checkbox"] {
      width: 14px;
      height: 14px;
      vertical-align: middle;
      accent-color: #36d687;
      margin: 0 4px 0 0;
      flex-shrink: 0;
    }

    /* Compact Angle + Power KPI + 4-bar gauge */
    #rea-mobile-hero {
      background: linear-gradient(135deg, rgba(16, 44, 58, 0.94), rgba(11, 29, 41, 0.94));
      border: 1px solid rgba(88, 168, 146, 0.45);
      border-radius: 8px;
      padding: 4px 6px 5px;
      margin: 0;
    }

    #rea-mobile-hero-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 4px;
      margin-bottom: 4px;
    }

    .rea-kpi {
      background: rgba(7, 17, 25, 0.74);
      border: 1px solid rgba(72, 117, 138, 0.35);
      border-radius: 6px;
      padding: 2px 5px;
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 4px;
    }

    .rea-kpi-label {
      font-size: 8.5px;
      font-weight: 700;
      letter-spacing: 0.35px;
      color: #8cb2c7;
      text-transform: uppercase;
    }

    .rea-kpi-val {
      font-size: 13px;
      font-weight: 800;
      color: #6affac;
      line-height: 1.15;
    }

    .rea-kpi-val.power {
      color: #7ee8fa;
    }

    .rea-kpi-sub {
      font-size: 8.5px;
      color: #b7d7e8;
      white-space: nowrap;
    }

    .rea-gauge-wrap {
      position: relative;
      height: 7px;
      border-radius: 4px;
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
      font-size: 8px;
      color: #86adc2;
      margin-top: 1px;
      padding: 0 1px;
    }

    #rea-aduka-auto-status {
      font-size: 9.5px !important;
      line-height: 1.2 !important;
      padding: 4px 6px !important;
      border-radius: 6px !important;
      margin: 0 !important;
      max-height: 44px;
      overflow-y: auto;
    }

    #rea-action-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 4px;
    }

    #rea-action-row button {
      margin: 0 !important;
      width: 100% !important;
      min-height: 26px !important;
    }

    #rea-aduka-apply {
      background: rgba(28, 72, 92, 0.95) !important;
      border: 1px solid #59a8c9 !important;
      color: #eefaff !important;
    }

    #rea-aduka-fire {
      display: inline-flex !important;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #1b8c52, #25a864) !important;
      border: 1px solid #6affac !important;
      color: #ffffff !important;
    }

    #rea-detail-compact {
      font-size: 9.5px !important;
      line-height: 1.2 !important;
      color: #b8d7e6 !important;
      margin: 0 !important;
    }

    /* Right column controls */
    #rea-arc-mode {
      margin: 0 !important;
      width: 100% !important;
    }

    #rea-tune-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 4px;
      flex-wrap: nowrap;
      background: rgba(12, 27, 38, 0.8);
      border: 1px solid rgba(72, 117, 138, 0.35);
      border-radius: 6px;
      padding: 3px 5px;
    }

    #rea-tune-row > div,
    #rea-tune-row > label {
      margin: 0 !important;
      display: inline-flex !important;
      align-items: center;
      gap: 3px !important;
      font-size: 9.5px !important;
      color: #cde6f4;
      white-space: nowrap;
    }

    #rea-angle-input {
      width: 44px !important;
      min-width: 44px !important;
      text-align: center;
      padding: 1px 2px !important;
    }

    #rea-terrain-clearance {
      width: 34px !important;
      min-width: 34px !important;
      text-align: center;
      padding: 1px 2px !important;
    }

    #rea-tune-row button {
      min-width: 24px !important;
      padding: 0 4px !important;
      background: #1d3c4e !important;
      color: #ffffff !important;
      border: 1px solid #4d7890 !important;
    }

    #rea-options-box {
      display: flex;
      flex-direction: column;
      gap: 3px;
      background: rgba(12, 27, 38, 0.72);
      border: 1px solid rgba(72, 117, 138, 0.32);
      border-radius: 6px;
      padding: 4px 6px;
    }

    #rea-options-box label,
    #rea-options-box > div {
      margin: 0 !important;
      display: flex !important;
      align-items: center;
      font-size: 10px !important;
      color: #e4f5ff;
      line-height: 1.2 !important;
    }

    #rea-options-box input[type="number"] {
      width: 38px !important;
      height: 22px !important;
      min-height: 22px !important;
      text-align: center;
      margin-left: 4px;
    }

    #rea-turtle-ss-timing,
    #rea-boomer-learn-controls {
      margin: 0 !important;
      padding: 4px 6px !important;
      font-size: 9.5px !important;
      border-radius: 6px !important;
    }

    #rea-extra-controls {
      margin-top: 5px !important;
      padding-top: 5px !important;
    }

    #rea-hidden-mobiles {
      margin-top: 5px !important;
      padding-top: 5px !important;
    }

    #rea-brand-footer {
      margin-top: 4px !important;
      padding-top: 3px !important;
      border-top: 1px solid rgba(43, 70, 86, 0.65) !important;
      text-align: center;
      line-height: 1.1;
    }

    #rea-brand-footer a {
      font-size: 9.5px !important;
    }

    /* Tablet scaling: slightly roomier while preserving zero-scroll 2-column layout */
    @media (min-width: 901px) and (min-height: 521px) {
      #rea-mobile-bar {
        top: 10px;
        left: 10px;
        width: 80px;
        gap: 6px;
      }

      .rea-mbtn {
        min-height: 34px;
        padding: 0 8px;
        border-radius: 12px;
        font-size: 11.5px;
      }

      #rea-mobile-hud {
        top: 8px;
        right: 84px;
        padding: 6px 12px 7px;
        font-size: 12px;
      }

      #rea-dragon-aim-panel {
        top: 10px !important;
        left: 98px !important;
        max-width: calc(100vw - 108px) !important;
        max-height: calc(100vh - 20px) !important;
        padding: 8px 10px 9px !important;
        font-size: 11.5px !important;
      }

      #rea-dragon-aim-panel.rea-in-battle {
        width: min(560px, calc(100vw - 108px)) !important;
      }

      #rea-dragon-aim-panel select,
      #rea-dragon-aim-panel input[type="number"],
      #rea-dragon-aim-panel button {
        min-height: 30px !important;
        height: 30px !important;
        font-size: 11.5px !important;
      }

      .rea-kpi-val {
        font-size: 15px;
      }

      #rea-wind-clock {
        width: 30px !important;
        height: 30px !important;
      }

      #rea-wind-readout {
        font-size: 11px !important;
      }
    }
  `;
  document.documentElement.append(style);

  let autoCollapsedOnce = false;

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
        if (opt.value === 'manual') opt.textContent = 'Manual (tocar)';
        if (opt.value === 'lowhp') opt.textContent = 'Auto: Menos HP';
        if (opt.value === 'nearest') opt.textContent = 'Auto: Cercano';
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

    // Mark only leaf PC-only controls so CSS hides them without ever matching parent containers
    for (const el of panel.querySelectorAll('div, label')) {
      const txt = el.textContent || '';
      if (
        (el.tagName === 'LABEL' && el.children.length <= 1 && txt.includes('Tecla disparo:')) ||
        (el.tagName === 'DIV' && el.children.length === 0 && (txt.includes('Atajos: F2') || txt.includes('Cian: dirección') || txt.includes('Xanh lam:')))
      ) {
        el.classList.add('rea-desktop-only');
      }
    }
  }

  function enhancePanelStructure(panel, aim) {
    if (panel.dataset.mobileEnhanced === '1') return;
    panel.dataset.mobileEnhanced = '1';

    // 1. Build ultra-compact top header with inline wind clock + lines toggle + close button
    const origTitle = panel.firstElementChild;
    const origLinesToggle = Array.from(panel.children).find(
      (el) => el.tagName === 'BUTTON' && el.id !== 'rea-gui-hide'
    );

    const header = document.createElement('div');
    header.id = 'rea-mobile-header';

    const titleWrap = document.createElement('div');
    titleWrap.id = 'rea-mobile-header-title';
    const grip = document.createElement('span');
    grip.textContent = '⋮⋮';
    grip.style.color = '#6e9bb2';
    grip.style.fontSize = '10px';

    if (origTitle) {
      origTitle.style.fontSize = 'inherit';
      origTitle.style.color = 'inherit';
      origTitle.style.margin = '0';
      origTitle.style.overflow = 'hidden';
      origTitle.style.textOverflow = 'ellipsis';
      titleWrap.append(grip, origTitle);
    }

    const headerWind = document.createElement('div');
    headerWind.id = 'rea-header-wind';
    const windCanvas = document.getElementById('rea-wind-clock');
    const windReadout = document.getElementById('rea-wind-readout');
    const origWindRow = windCanvas?.parentElement;
    if (windCanvas && windReadout) {
      headerWind.append(windCanvas, windReadout);
      if (origWindRow && origWindRow !== headerWind) {
        origWindRow.style.display = 'none';
      }
    }

    const headerActions = document.createElement('div');
    headerActions.id = 'rea-header-actions';

    const linesSlot = document.createElement('span');
    linesSlot.id = 'rea-header-lines-slot';
    if (origLinesToggle) {
      linesSlot.append(origLinesToggle);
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

    headerActions.append(linesSlot, closeBtn);
    header.append(titleWrap, headerWind, headerActions);
    panel.prepend(header);

    // Touch drag on header (keeps panel clear of the top bar)
    let drag = null;
    header.addEventListener('touchstart', (e) => {
      if (e.target.closest('button') || e.touches.length !== 1) return;
      const t = e.touches[0];
      const r = panel.getBoundingClientRect();
      drag = { dx: t.clientX - r.left, dy: t.clientY - r.top };
      panel.style.opacity = '0.94';
    }, { passive: true });

    window.addEventListener('touchmove', (e) => {
      if (!drag || e.touches.length !== 1) return;
      const t = e.touches[0];
      const r = panel.getBoundingClientRect();
      const w = r.width || 248;
      const h = Math.min(r.height || 180, innerHeight - 16);
      const minLeft = 78;
      const left = Math.max(minLeft, Math.min(Math.max(minLeft, innerWidth - w - 6), t.clientX - drag.dx));
      const top = Math.max(6, Math.min(Math.max(6, innerHeight - h - 6), t.clientY - drag.dy));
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

    // 2. Reorganize #rea-battle-box into a compact 2-column landscape grid so EVERY option fits without scrolling
    const battleBox = document.getElementById('rea-battle-box');
    const extraBox = document.getElementById('rea-extra-controls');
    if (battleBox && !document.getElementById('rea-battle-grid')) {
      const targetSelect = battleBox.querySelector('select[aria-label="Objetivo Autoaim"]') || battleBox.querySelector('select');
      const targetModeSelect = document.getElementById('rea-target-mode');
      const autoStatus = document.getElementById('rea-aduka-auto-status');
      const ssBox = document.getElementById('rea-turtle-ss-timing');
      const arcMode = document.getElementById('rea-arc-mode');
      const bungeRow = document.getElementById('rea-bunge-depth')?.closest('label');
      const boomerRow = document.getElementById('rea-boomer-method')?.closest('label');
      const turtleRow = document.getElementById('rea-turtle-ss-mode')?.closest('label');
      const mirrorRow = document.getElementById('rea-prefer-mirror')?.closest('label');
      const learnBox = document.getElementById('rea-boomer-learn-controls');
      const angleRow = document.getElementById('rea-angle-input')?.parentElement;
      const clearanceRow = document.getElementById('rea-terrain-clearance')?.closest('label');
      const longRow = document.getElementById('rea-long-arc')?.closest('label');
      const applyBtn = document.getElementById('rea-aduka-apply');
      const fireBtn = document.getElementById('rea-aduka-fire');
      const autoAdjRow = document.getElementById('rea-aduka-auto-adjust')?.closest('label');

      // Identify detail div (the plain whiteSpace:pre-line div before hint)
      const remainingDivs = Array.from(battleBox.children).filter(
        (el) =>
          el.tagName === 'DIV' &&
          !el.id &&
          el !== origWindRow &&
          el !== angleRow &&
          !(el.textContent || '').includes('Cian:')
      );
      const detailEl = remainingDivs[0] || null;
      if (detailEl) detailEl.id = 'rea-detail-compact';

      // Build compact Hero KPI card
      const hero = document.createElement('div');
      hero.id = 'rea-mobile-hero';
      hero.innerHTML = `
        <div id="rea-mobile-hero-grid">
          <div class="rea-kpi">
            <div>
              <div class="rea-kpi-label">Ángulo</div>
              <div class="rea-kpi-sub" id="rea-kpi-dir">Esperando</div>
            </div>
            <div class="rea-kpi-val" id="rea-kpi-angle">--°</div>
          </div>
          <div class="rea-kpi">
            <div>
              <div class="rea-kpi-label">Potencia</div>
              <div class="rea-kpi-sub" id="rea-kpi-bars">0.00b</div>
            </div>
            <div class="rea-kpi-val power" id="rea-kpi-power">--</div>
          </div>
        </div>
        <div class="rea-gauge-wrap">
          <div class="rea-gauge-fill" id="rea-kpi-gauge"></div>
          <div class="rea-gauge-ticks"><span></span><span></span><span></span><span></span></div>
        </div>
        <div class="rea-gauge-labels"><span>0</span><span>1</span><span>2</span><span>3</span><span>4</span></div>
      `;

      // Left column: Target + Mode, KPI Gauge, Status, Apply+Fire buttons, Detail
      const colLeft = document.createElement('div');
      colLeft.id = 'rea-col-left';

      const targetRow = document.createElement('div');
      targetRow.id = 'rea-target-row';
      if (targetSelect) {
        targetSelect.id = 'rea-target-select';
        targetRow.append(targetSelect);
      }
      if (targetModeSelect) targetRow.append(targetModeSelect);
      colLeft.append(targetRow, hero);
      if (autoStatus) colLeft.append(autoStatus);

      const actionRow = document.createElement('div');
      actionRow.id = 'rea-action-row';
      if (applyBtn) {
        applyBtn.textContent = 'APLICAR';
        actionRow.append(applyBtn);
      }
      if (fireBtn) {
        fireBtn.textContent = 'DISPARAR';
        actionRow.append(fireBtn);
      }
      colLeft.append(actionRow);
      if (detailEl) colLeft.append(detailEl);

      // Right column: Arc Mode, Angle +/- + Clearance inline, ALL battle checkboxes (Auto-adjust, Long Arc, ESP, Auto-Fire)
      const colRight = document.createElement('div');
      colRight.id = 'rea-col-right';

      if (arcMode) colRight.append(arcMode);
      for (const cond of [bungeRow, boomerRow, turtleRow, mirrorRow, ssBox]) {
        if (cond) colRight.append(cond);
      }

      const tuneRow = document.createElement('div');
      tuneRow.id = 'rea-tune-row';
      if (angleRow) {
        // Shorten "Ángulo ° " text node inside angleRow so it fits next to Margen
        for (const node of Array.from(angleRow.childNodes)) {
          if (node.nodeType === Node.TEXT_NODE && node.textContent.includes('Ángulo')) {
            node.textContent = 'Áng:';
          }
        }
        tuneRow.append(angleRow);
      }
      if (clearanceRow) {
        for (const node of Array.from(clearanceRow.childNodes)) {
          if (node.nodeType === Node.TEXT_NODE && node.textContent.includes('Margen')) {
            node.textContent = 'Marg:';
          }
        }
        tuneRow.append(clearanceRow);
      }
      if (tuneRow.children.length) colRight.append(tuneRow);

      const optionsBox = document.createElement('div');
      optionsBox.id = 'rea-options-box';
      if (autoAdjRow) optionsBox.append(autoAdjRow);
      if (longRow) optionsBox.append(longRow);

      // Pull battle-only options (ESP + Auto-disparo) out of #rea-extra-controls so they are ALWAYS visible in battle
      if (extraBox) {
        const extraChildren = Array.from(extraBox.children);
        const espLabel = extraChildren.find((el) => el.tagName === 'LABEL' && (el.textContent || '').includes('HP / SD'));
        const autoFireRow = extraChildren.find((el) => el.tagName === 'DIV' && (el.textContent || '').includes('Auto-disparo'));
        if (espLabel) optionsBox.append(espLabel);
        if (autoFireRow) optionsBox.append(autoFireRow);
      }
      colRight.append(optionsBox);
      if (learnBox) colRight.append(learnBox);

      const grid = document.createElement('div');
      grid.id = 'rea-battle-grid';
      grid.append(colLeft, colRight);
      battleBox.prepend(grid);
    }

    // Tag brand footer cleanly
    const brandLink = panel.querySelector('a[href*="peruvianhosting.net"]');
    if (brandLink && brandLink.parentElement) {
      brandLink.parentElement.id = 'rea-brand-footer';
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

    // Top-left Quick Action Bar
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
          (t) => t && t !== p && typeof t.n === 'number' && t.n !== p?.n && t.is_alive && !t.is_teammate
        );
        if (!enemies.length) return;
        const idx = enemies.findIndex((t) => t.n === aim.targetNumber);
        const next = enemies[(idx + 1) % enemies.length];
        aim.targetNumber = next.n;
        const sel = document.getElementById('rea-target-select') || panel.querySelector('select');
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

    const wasInBattle = panel.classList.contains('rea-in-battle');
    panel.classList.toggle('rea-in-battle', inBattle);
    if (wasInBattle !== inBattle && panel.style.left) {
      const r = panel.getBoundingClientRect();
      const curLeft = parseFloat(panel.style.left);
      const curTop = parseFloat(panel.style.top);
      if (Number.isFinite(curLeft)) {
        const minLeft = 78;
        const clampedLeft = Math.max(minLeft, Math.min(Math.max(minLeft, innerWidth - (r.width || 248) - 6), curLeft));
        panel.style.setProperty('left', Math.round(clampedLeft) + 'px', 'important');
      }
      if (Number.isFinite(curTop)) {
        const clampedTop = Math.max(6, Math.min(Math.max(6, innerHeight - Math.min(r.height || 180, innerHeight - 16) - 6), curTop));
        panel.style.setProperty('top', Math.round(clampedTop) + 'px', 'important');
      }
    }

    // Keep #rea-extra-controls (which now only holds Room Auto-Ready / Auto-Start) visible ONLY in room
    const extraBox = document.getElementById('rea-extra-controls');
    if (extraBox) {
      extraBox.style.display = inBattle ? 'none' : 'block';
    }

    // Keep header wind text compact (single line without "Dirección del viento")
    const windReadout = document.getElementById('rea-wind-readout');
    if (windReadout && windReadout.textContent && windReadout.textContent.includes('\n')) {
      windReadout.textContent = windReadout.textContent.split('\n')[0];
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
        (t) => t && t !== p && typeof t.n === 'number' && t.n !== p.n && t.is_alive && !t.is_teammate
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

      // Sync compact Angle + Power KPI + 4-bar visual gauge
      const kpiAngle = document.getElementById('rea-kpi-angle');
      const kpiDir = document.getElementById('rea-kpi-dir');
      const kpiPower = document.getElementById('rea-kpi-power');
      const kpiBars = document.getElementById('rea-kpi-bars');
      const kpiGauge = document.getElementById('rea-kpi-gauge');
      if (kpiAngle && kpiPower && kpiBars && kpiGauge) {
        if (ready && powerVal !== null && angleVal !== null) {
          const pct = Math.max(0, Math.min(100, (powerVal / 400) * 100));
          kpiAngle.textContent = `${angleVal.toFixed(1)}°`;
          kpiDir.textContent = res?.look === 0 ? '← Izq' : res?.look === 1 ? 'Der →' : (isEstimate ? 'Est.' : 'Exacto');
          kpiPower.textContent = `${Math.round(powerVal)}`;
          kpiBars.textContent = `${(powerVal / 100).toFixed(2)}b`;
          kpiGauge.style.width = `${pct.toFixed(1)}%`;
          kpiGauge.classList.toggle('estimate', isEstimate);
        } else {
          kpiAngle.textContent = '--°';
          kpiDir.textContent = tgt ? 'Calc…' : 'Sin obj.';
          kpiPower.textContent = '--';
          kpiBars.textContent = '0.00b';
          kpiGauge.style.width = '0%';
          kpiGauge.classList.remove('estimate');
        }
      }

      // Keep in-panel Apply & Fire labels clean and short
      const applyBtn = document.getElementById('rea-aduka-apply');
      if (applyBtn) {
        applyBtn.textContent = res?.ready ? 'APLICAR' : 'SIN CÁLCULO';
      }
      const panelFireBtn = document.getElementById('rea-aduka-fire');
      if (panelFireBtn) {
        panelFireBtn.textContent = res?.ready ? 'DISPARAR' : 'ESPERANDO';
      }

      // Top-right Mini-HUD (hidden whenever the full panel is open so they never collide)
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
      hud.style.display = aim.guiHidden ? 'flex' : 'none';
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
