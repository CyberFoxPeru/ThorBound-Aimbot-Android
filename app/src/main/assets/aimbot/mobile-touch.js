(() => {
  if (globalThis.__reaMobileTouchInstalled) return;
  globalThis.__reaMobileTouchInstalled = true;

  function setupTouch() {
    const panel = document.getElementById('rea-dragon-aim-panel');
    const aim = globalThis.__reaDragonAim;
    if (!panel || !aim) return;

    if (window.innerWidth < 900) {
      panel.style.width = '196px';
      panel.style.maxHeight = 'calc(100vh - 24px)';
      panel.style.fontSize = '10.5px';
    }

    const title = panel.firstElementChild;
    if (title && !title.dataset.touchDragBound) {
      title.dataset.touchDragBound = '1';
      let drag = null;
      title.addEventListener('touchstart', (e) => {
        if (e.touches.length !== 1) return;
        const t = e.touches[0];
        const r = panel.getBoundingClientRect();
        drag = { dx: t.clientX - r.left, dy: t.clientY - r.top };
        panel.style.opacity = '0.94';
      }, { passive: true });
      window.addEventListener('touchmove', (e) => {
        if (!drag || e.touches.length !== 1) return;
        const t = e.touches[0];
        const r = panel.getBoundingClientRect();
        const w = r.width || 196, h = Math.min(r.height || 140, innerHeight - 12);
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

    if (!document.getElementById('rea-mobile-fab')) {
      const fabWrap = document.createElement('div');
      fabWrap.id = 'rea-mobile-fab';
      Object.assign(fabWrap.style, {
        position: 'fixed', left: '10px', bottom: '10px', zIndex: '2147483647',
        display: 'flex', gap: '8px', pointerEvents: 'auto'
      });

      const toggleBtn = document.createElement('button');
      toggleBtn.textContent = 'AIM';
      Object.assign(toggleBtn.style, {
        padding: '8px 12px', borderRadius: '20px', border: '1px solid #4a7c92',
        background: 'rgba(12,28,38,0.92)', color: '#6affac', fontWeight: 'bold',
        fontSize: '12px', boxShadow: '0 3px 10px rgba(0,0,0,0.45)'
      });
      toggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        aim.setGuiHidden(!aim.guiHidden);
      });

      const fireBtn = document.createElement('button');
      fireBtn.id = 'rea-mobile-fire-fab';
      fireBtn.textContent = 'DISPARAR';
      Object.assign(fireBtn.style, {
        padding: '8px 14px', borderRadius: '20px', border: '1px solid #3fb97a',
        background: 'rgba(26,105,64,0.95)', color: '#ffffff', fontWeight: 'bold',
        fontSize: '12px', boxShadow: '0 3px 10px rgba(0,0,0,0.45)', display: 'none'
      });
      fireBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        document.getElementById('rea-aduka-fire')?.click();
      });

      fabWrap.append(toggleBtn, fireBtn);
      document.documentElement.append(fabWrap);

      setInterval(() => {
        const inBattle = !!(globalThis.__reaDragonNetwork?.game && globalThis.__reaDragonRenderer?.myPlayer);
        fireBtn.style.display = inBattle ? 'inline-block' : 'none';
      }, 600);
    }
  }

  setInterval(setupTouch, 1000);
  setupTouch();
})();
