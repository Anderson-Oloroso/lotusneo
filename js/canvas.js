/* Canvas de constelación geométrica Lotus Neo Prism (60 FPS DPR-aware + prefers-reduced-motion) */
(() => {
  const canvas = document.getElementById('prismCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let width = window.innerWidth;
  let height = window.innerHeight;
  let rafId = 0;
  const pointer = { x: -9999, y: -9999, active: false };

  const resize = () => {
    width = window.innerWidth;
    height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  resize();

  const count = width < 768 ? 18 : 34;
  const nodes = Array.from({ length: count }, (_, i) => ({
    x: (((i * 37) % 94) + 3) / 100 * width,
    y: (((i * 53) % 94) + 3) / 100 * height,
    vx: (i % 2 === 0 ? 1 : -1) * (0.12 + (i % 4) * 0.04),
    vy: (i % 3 === 0 ? -1 : 1) * (0.1 + (i % 3) * 0.04),
    size: 2.2 + (i % 3) * 1.1,
    crimson: i % 2 === 0
  }));

  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('pointermove', (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.active = true;
  }, { passive: true });
  window.addEventListener('mouseout', () => { pointer.active = false; }, { passive: true });

  const render = () => {
    const isDark = document.documentElement.getAttribute('data-bs-theme') !== 'light';
    ctx.clearRect(0, 0, width, height);

    const strokeA = isDark ? 'rgba(255, 107, 53, 0.30)' : 'rgba(200, 29, 56, 0.22)';
    const strokeB = isDark ? 'rgba(255, 209, 102, 0.24)' : 'rgba(255, 107, 53, 0.22)';
    const lineCol = isDark ? 'rgba(255, 107, 53, 0.14)' : 'rgba(200, 29, 56, 0.11)';
    const cursorLine = isDark ? 'rgba(255, 209, 102, 0.28)' : 'rgba(255, 107, 53, 0.26)';

    for (let i = 0; i < nodes.length; i += 1) {
      const n = nodes[i];
      if (!reduced) {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;
      }

      if (pointer.active && !reduced) {
        const dx = pointer.x - n.x;
        const dy = pointer.y - n.y;
        const d = Math.hypot(dx, dy);
        if (d < 155) {
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.strokeStyle = cursorLine;
          ctx.lineWidth = 0.85;
          ctx.stroke();
        }
      }

      for (let j = i + 1; j < nodes.length; j += 1) {
        const m = nodes[j];
        const d = Math.hypot(n.x - m.x, n.y - m.y);
        if (d < 130) {
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(m.x, m.y);
          ctx.strokeStyle = lineCol;
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }
      }

      ctx.beginPath();
      ctx.moveTo(n.x, n.y - n.size);
      ctx.lineTo(n.x + n.size, n.y);
      ctx.lineTo(n.x, n.y + n.size);
      ctx.lineTo(n.x - n.size, n.y);
      ctx.closePath();
      ctx.fillStyle = n.crimson ? strokeA : strokeB;
      ctx.fill();
    }

    if (!reduced) {
      rafId = window.requestAnimationFrame(render);
    }
  };

  rafId = window.requestAnimationFrame(render);
  window.addEventListener('beforeunload', () => window.cancelAnimationFrame(rafId));
})();
