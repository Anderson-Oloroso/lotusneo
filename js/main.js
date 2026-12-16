document.addEventListener('DOMContentLoaded', () => {
  // 1. Idioma guardado (por defecto español)
  let lang = 'es';
  try {
    lang = localStorage.getItem('ln-lang') || 'es';
  } catch (e) {}

  let activeLayer = 'data';

  const renderArchLayer = () => {
    const currentLang = document.documentElement.lang === 'en' ? 'en' : 'es';
    const spec = ARCH_DETAILS[activeLayer] || ARCH_DETAILS.data;
    const badgeEl = document.getElementById('archBadge');
    const proofEl = document.getElementById('archProof');
    const headingEl = document.getElementById('archHeading');
    const bodyEl = document.getElementById('archBody');
    const nodesEl = document.getElementById('archNodes');

    if (badgeEl) badgeEl.textContent = spec.badge[currentLang];
    if (proofEl) proofEl.textContent = spec.proof;
    if (headingEl) headingEl.textContent = spec.heading[currentLang];
    if (bodyEl) bodyEl.textContent = spec.body[currentLang];
    if (nodesEl) {
      nodesEl.replaceChildren();
      spec.nodes.forEach((nodeLabel, idx) => {
        if (idx > 0) {
          const arrow = document.createElement('span');
          arrow.className = 'ln-arrow';
          arrow.textContent = '→';
          nodesEl.appendChild(arrow);
        }
        const badge = document.createElement('span');
        badge.className = 'ln-node';
        badge.textContent = nodeLabel;
        nodesEl.appendChild(badge);
      });
    }
  };

  window.__refreshLotusArch = renderArchLayer;

  if (lang !== 'es') {
    applyLanguage(lang);
  } else {
    renderArchLayer();
  }

  document.getElementById('langBtn')?.addEventListener('click', () => {
    applyLanguage(document.documentElement.lang === 'es' ? 'en' : 'es');
  });

  document.getElementById('themeBtn')?.addEventListener('click', toggleTheme);

  // 2. Selector interactivo de las 4 capas de arquitectura
  const layerTabs = document.querySelectorAll('.ln-layer-tab');
  layerTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      activeLayer = tab.dataset.layer || 'data';
      layerTabs.forEach((t) => {
        const isCurrent = t === tab;
        t.classList.toggle('active', isCurrent);
        t.setAttribute('aria-selected', isCurrent ? 'true' : 'false');
      });
      renderArchLayer();
    });
  });

  // 3. Filtro categorizado de Stack Tecnológico
  const stackBtns = document.querySelectorAll('.ln-filter-btn');
  const stackChips = document.querySelectorAll('#stackGrid .ln-chip');
  stackBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.stack || 'all';
      stackBtns.forEach((b) => b.classList.toggle('active', b === btn));
      stackChips.forEach((chip) => {
        const matches = cat === 'all' || chip.dataset.cat === cat;
        chip.classList.toggle('is-hidden', !matches);
      });
    });
  });

  // 4. Botón de copia rápida de correo institucional
  const copyBtn = document.getElementById('copyStudioEmailBtn');
  const copyLabel = document.getElementById('copyLabel');
  copyBtn?.addEventListener('click', () => {
    const email = copyBtn.dataset.email || 'anderson.oloroso@lotusneo.dev';
    navigator.clipboard?.writeText(email).catch(() => {});
    const currentLang = document.documentElement.lang === 'en' ? 'en' : 'es';
    if (copyLabel) {
      copyLabel.textContent = I18N[currentLang].ct_copied;
      window.setTimeout(() => {
        const refreshedLang = document.documentElement.lang === 'en' ? 'en' : 'es';
        copyLabel.textContent = I18N[refreshedLang].ct_copy;
      }, 2200);
    }
  });

  // 5. Barra superior de progreso al scroll + cierre automático menú móvil
  const progressBar = document.getElementById('scrollProgress');
  const updateScroll = () => {
    if (!progressBar) return;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.max(0, Math.min(1, window.scrollY / max));
    progressBar.style.transform = `scaleX(${ratio})`;
  };
  window.addEventListener('scroll', updateScroll, { passive: true });
  updateScroll();

  const menu = document.getElementById('menu');
  document.querySelectorAll('#menu .nav-link').forEach((link) => {
    link.addEventListener('click', () => {
      if (menu && menu.classList.contains('show')) {
        bootstrap.Collapse.getOrCreateInstance(menu).hide();
      }
    });
  });

  // 6. Scroll Reveal ligero con IntersectionObserver
  const revealEls = document.querySelectorAll('.ln-reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 },
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }
});
