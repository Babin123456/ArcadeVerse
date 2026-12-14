(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.ModalFreeformResizer = factory();
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const MIN_W = 320;
  const MIN_H = 240;

  function clampDimensions(width, height, viewportW, viewportH) {
    const maxW = Math.max(MIN_W, (Number(viewportW) || 1280) - 32);
    const maxH = Math.max(MIN_H, (Number(viewportH) || 800) - 64);
    return {
      width: Math.round(Math.min(maxW, Math.max(MIN_W, Number(width) || MIN_W))),
      height: Math.round(Math.min(maxH, Math.max(MIN_H, Number(height) || MIN_H)))
    };
  }

  function attachResizer(modalFrame, handleBtn) {
    if (!modalFrame || !handleBtn || typeof window === 'undefined') return null;
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let startW = 0;
    let startH = 0;

    const onDown = (e) => {
      dragging = true;
      startX = e.clientX;
      startY = e.clientY;
      const rect = modalFrame.getBoundingClientRect();
      startW = rect.width;
      startH = rect.height;
      e.preventDefault();
    };

    const onMove = (e) => {
      if (!dragging) return;
      const next = clampDimensions(
        startW + (e.clientX - startX),
        startH + (e.clientY - startY),
        window.innerWidth,
        window.innerHeight
      );
      modalFrame.style.width = `${next.width}px`;
      modalFrame.style.height = `${next.height}px`;
    };

    const onUp = () => { dragging = false; };

    handleBtn.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    return {
      destroy: () => {
        handleBtn.removeEventListener('pointerdown', onDown);
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
      }
    };
  }

  return { MIN_W, MIN_H, clampDimensions, attachResizer };
}));
