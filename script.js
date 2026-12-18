(() => {
  'use strict';

  /* =========================================
     Dados das fichas dos projetos (Modal)
     ========================================= */
  const LABS_DATA = {
    orcamento: {
      code: 'LAB // 01 • DISRUPTIVOS',
      status: 'EM DESENVOLVIMENTO',
      statusClass: 'pill-dev',
      title: 'App de Orçamento Inteligente',
      summary:
        'Aplicativo Canvas desenvolvido dentro da trilha fundamental Disruptivos, integrando interface no Power Apps com listas estruturadas do SharePoint.',
      points: [
        'Telas Canvas com navegação clara e campos validados',
        'Conexão direta com listas e colunas do SharePoint',
        'Primeiras fórmulas em Power Fx (Filter, LookUp, Patch)',
        'Registro prático de erros e aprendizados da trilha'
      ],
      next:
        'Gravar o GIF atualizado das telas (./assets/gifs/orcamento-powerapps.gif), finalizar cálculos e publicar notas no GitHub.'
    },
    aprovacao: {
      code: 'LAB // 02 • FLUXOS',
      status: 'ESTUDO',
      statusClass: 'pill-study',
      title: 'Fluxo de Aprovação & Alertas',
      summary:
        'Laboratório no Power Automate para praticar fluxos automáticos disparados por novos registros em lista do SharePoint, incluindo etapa de aprovação e retorno.',
      points: [
        'Gatilhos baseados em criação e alteração de item',
        'Ações condicionais e etapa básica de aprovação',
        'Atualização de status e aviso por e-mail',
        'Leitura de histórico de execução para depuração'
      ],
      next:
        'Testar cenários de rejeição/timeout e salvar a captura animada em ./assets/gifs/aprovacao-automate.gif.'
    },
    sharepoint: {
      code: 'LAB // 03 • DADOS',
      status: 'ESTUDO',
      statusClass: 'pill-study',
      title: 'Base Estruturada no SharePoint',
      summary:
        'Organização de listas, tipos de coluna e relacionamentos simples para dar suporte consistente aos aplicativos Canvas e fluxos automatizados.',
      points: [
        'Escolha adequada de tipos de coluna (texto, número, escolha, data)',
        'Padronização de nomes para facilitar fórmulas em Power Fx',
        'Noções de delegação ao consultar listas no Power Apps',
        'Aplicação de fundamentos de Big Data na modelagem'
      ],
      next:
        'Documentar o esquema da lista no README e registrar o GIF em ./assets/gifs/base-sharepoint.gif.'
    },
    automacoes: {
      code: 'LAB // 04 • INTEGRAÇÕES',
      status: 'ESTUDO',
      statusClass: 'pill-study',
      title: 'Automações Low-Code (n8n / Make)',
      summary:
        'Experimentos paralelos em n8n e Make para comparar abordagens visuais, entender webhooks, JSON e APIs REST fora do ecossistema Microsoft.',
      points: [
        'Recepção de eventos via Webhook e gatilhos agendados',
        'Manipulação e filtro de payloads JSON',
        'Roteadores condicionais e noções de tratamento de erro',
        'Visão comparativa entre n8n, Make e Power Automate'
      ],
      next:
        'Publicar templates pequenos exportáveis e adicionar o preview em ./assets/gifs/fluxos-n8n-make.gif.'
    }
  };

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* =========================================
     0. Fallback automático para GIFs ausentes
     ========================================= */
  document.querySelectorAll('.gif-slot').forEach((slot) => {
    const img = slot.querySelector('.gif-media');
    if (!img) {
      slot.classList.add('is-fallback');
      return;
    }

    const useFallback = () => slot.classList.add('is-fallback');
    const useImage = () => slot.classList.remove('is-fallback');

    img.addEventListener('error', useFallback);
    img.addEventListener('load', useImage);

    if (img.complete && img.naturalWidth === 0) {
      useFallback();
    }
  });

  /* =========================================
     Toast utilitário
     ========================================= */
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2500);
  }

  /* =========================================
     1. Barra de progresso de scroll
     ========================================= */
  const progressBar = document.getElementById('scroll-progress');

  function updateProgress() {
    if (!progressBar) return;
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
    progressBar.style.width = `${pct}%`;
  }

  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  /* =========================================
     2. Loop rAF unificado: Hero Zoom + Paralaxe
     ========================================= */
  const heroTrack = document.querySelector('.hero-scroll-track');
  const heroPortrait = document.getElementById('hero-portrait');
  const heroBgLayer = document.getElementById('hero-bg-layer');
  const heroStrokeMain = document.getElementById('hero-stroke-main');
  const heroStrokeAccent = document.getElementById('hero-stroke-accent');
  const heroScrollHint = document.getElementById('hero-scroll-hint');
  const heroScrollPct = document.getElementById('hero-scroll-pct');
  const parallaxCols = Array.from(document.querySelectorAll('.hall-col[data-parallax]'));

  const strokes = [heroStrokeMain, heroStrokeAccent]
    .filter(Boolean)
    .map((path) => {
      const length = path.getTotalLength();
      path.style.strokeDasharray = `${length}`;
      path.style.strokeDashoffset = `${length}`;
      return { path, length };
    });

  function clamp(val, min, max) {
    return Math.min(max, Math.max(min, val));
  }

  if (reducedMotion) {
    if (heroPortrait) {
      heroPortrait.style.transform = 'scale(1)';
      heroPortrait.style.filter = 'none';
    }
    strokes.forEach(({ path }) => { path.style.strokeDashoffset = '0'; });
  } else {
    let currentHeroP = 0;
    let targetHeroP = 0;
    let rafId = null;

    function computeTargets() {
      if (heroTrack) {
        const rect = heroTrack.getBoundingClientRect();
        const scrollable = Math.max(1, heroTrack.offsetHeight - window.innerHeight);
        targetHeroP = clamp(-rect.top / scrollable, 0, 1);
      }
    }

    function renderHero(p) {
      if (heroPortrait) {
        const startScale = 1.18;
        const endScale = 0.86;
        const scale = startScale + (endScale - startScale) * p;
        const gray = p * 100;
        const contrast = 1.04 + p * 0.34;
        const brightness = 1 - p * 0.08;

        // Zoom out suave + descoloração progressiva (cor -> P&B/contraste)
        heroPortrait.style.transform = `translate3d(0, 0, 0) scale(${scale.toFixed(4)})`;
        heroPortrait.style.filter = `grayscale(${gray.toFixed(1)}%) contrast(${contrast.toFixed(3)}) brightness(${brightness.toFixed(3)})`;
      }

      if (heroBgLayer) {
        const bgScale = 1 + p * 0.12;
        const bgOpacity = 1 - p * 0.58;
        heroBgLayer.style.transform = `scale(${bgScale.toFixed(4)})`;
        heroBgLayer.style.opacity = bgOpacity.toFixed(3);
      }

      if (strokes[0]) {
        const drawMain = clamp(0.06 + p * 0.99, 0, 1);
        strokes[0].path.style.strokeDashoffset = (strokes[0].length * (1 - drawMain)).toFixed(2);
      }
      if (strokes[1]) {
        const drawAccent = clamp(p * 1.1, 0, 1);
        strokes[1].path.style.strokeDashoffset = (strokes[1].length * (1 - drawAccent)).toFixed(2);
      }

      if (heroScrollHint) {
        heroScrollHint.style.opacity = clamp(1 - p * 0.85, 0.15, 1).toFixed(3);
      }
      if (heroScrollPct) {
        heroScrollPct.textContent = `${String(Math.round(p * 100)).padStart(2, '0')}%`;
      }
    }

    function renderParallax() {
      const desktop = window.innerWidth > 820;
      const vh = window.innerHeight;

      parallaxCols.forEach((col) => {
        if (!desktop) {
          col.style.transform = 'none';
          return;
        }
        const factor = parseFloat(col.dataset.parallax || '0');
        const rect = col.parentElement.getBoundingClientRect();
        const centerProgress = clamp((vh - rect.top) / (vh + rect.height), 0, 1) - 0.5;
        const offset = centerProgress * factor * 2;
        col.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0)`;
      });
    }

    function tick() {
      const diff = targetHeroP - currentHeroP;
      if (Math.abs(diff) < 0.0008) {
        currentHeroP = targetHeroP;
        renderHero(currentHeroP);
        renderParallax();
        rafId = null;
        return;
      }
      currentHeroP += diff * 0.14;
      renderHero(currentHeroP);
      renderParallax();
      rafId = requestAnimationFrame(tick);
    }

    function schedule() {
      computeTargets();
      if (!rafId) {
        rafId = requestAnimationFrame(tick);
      }
    }

    computeTargets();
    currentHeroP = targetHeroP;
    renderHero(currentHeroP);
    renderParallax();

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
  }

  /* =========================================
     3. Cursor customizado (desktop)
     ========================================= */
  const cursorDot = document.getElementById('cursor-dot');
  const cursorRing = document.getElementById('cursor-ring');
  const cursorLabel = document.getElementById('cursor-label');

  if (finePointer && !reducedMotion && cursorDot && cursorRing) {
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;
    let active = false;

    window.addEventListener(
      'mousemove',
      (event) => {
        mouseX = event.clientX;
        mouseY = event.clientY;
        cursorDot.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;

        if (!active) {
          active = true;
          document.body.classList.add('has-custom-cursor');
        }
      },
      { passive: true }
    );

    document.addEventListener('mouseleave', () => {
      document.body.classList.remove('has-custom-cursor');
      active = false;
    });

    function animateRing() {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      cursorRing.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%, -50%)`;
      requestAnimationFrame(animateRing);
    }

    requestAnimationFrame(animateRing);

    document.querySelectorAll('a, button, [data-cursor]').forEach((el) => {
      el.addEventListener('mouseenter', () => {
        cursorRing.classList.add('is-hover');
        if (cursorLabel) cursorLabel.textContent = el.dataset.cursor || '';
      });
      el.addEventListener('mouseleave', () => {
        cursorRing.classList.remove('is-hover');
        if (cursorLabel) cursorLabel.textContent = '';
      });
    });
  }

  /* =========================================
     4. Menu mobile
     ========================================= */
  const menuToggle = document.getElementById('menu-toggle');
  const mainNav = document.getElementById('main-nav');

  function setMenuOpen(open) {
    if (!menuToggle || !mainNav) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    mainNav.classList.toggle('is-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  }

  if (menuToggle && mainNav) {
    menuToggle.addEventListener('click', () => {
      const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!expanded);
    });
  }

  /* =========================================
     5. Navegação suave & link ativo
     ========================================= */
  const header = document.querySelector('.site-header');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const sections = Array.from(document.querySelectorAll('main section[id]'));

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const href = link.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;

      event.preventDefault();
      setMenuOpen(false);

      const offset = header ? header.offsetHeight : 0;
      const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - offset);

      window.scrollTo({
        top,
        behavior: reducedMotion ? 'auto' : 'smooth'
      });

      history.replaceState(null, '', href);
    });
  });

  if ('IntersectionObserver' in window && sections.length && navLinks.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('id');
          navLinks.forEach((link) => {
            link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
          });
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );

    sections.forEach((sec) => navObserver.observe(sec));
  }

  /* =========================================
     6. Filtro da Vitrine (Hall of Fame)
     ========================================= */
  const filterBtns = Array.from(document.querySelectorAll('.filter-btn'));
  const hallCards = Array.from(document.querySelectorAll('#hall-grid .hall-card'));

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      hallCards.forEach((card) => {
        const tools = (card.dataset.tools || '').split(' ');
        const show = filter === 'todos' || tools.includes(filter);
        card.classList.toggle('is-hidden', !show);
        if (show) card.classList.add('is-visible');
      });
    });
  });

  /* =========================================
     7. Modal de ficha dos projetos
     ========================================= */
  const modal = document.getElementById('lab-modal');
  const modalCode = document.getElementById('modal-code');
  const modalStatus = document.getElementById('modal-status');
  const modalTitle = document.getElementById('modal-title');
  const modalSummary = document.getElementById('modal-summary');
  const modalPoints = document.getElementById('modal-points');
  const modalNext = document.getElementById('modal-next');
  const modalClose = document.getElementById('modal-close');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  let lastTrigger = null;

  function openModal(labKey, trigger) {
    const lab = LABS_DATA[labKey];
    if (!lab || !modal) return;

    lastTrigger = trigger || null;
    modalCode.textContent = lab.code;
    modalStatus.textContent = lab.status;
    modalStatus.className = `status-pill ${lab.statusClass}`;
    modalTitle.textContent = lab.title;
    modalSummary.textContent = lab.summary;
    modalNext.textContent = lab.next;

    modalPoints.innerHTML = '';
    lab.points.forEach((text) => {
      const li = document.createElement('li');
      li.textContent = text;
      modalPoints.appendChild(li);
    });

    modal.hidden = false;
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (modalClose) modalClose.focus();
  }

  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
  }

  hallCards.forEach((card) => {
    card.addEventListener('click', () => openModal(card.dataset.lab, card));
    card.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openModal(card.dataset.lab, card);
      }
    });
  });

  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
  if (modal) {
    modal.addEventListener('click', (event) => {
      if (event.target === modal) closeModal();
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeModal();
      setMenuOpen(false);
    }
  });

  /* =========================================
     8. Copiar e-mail
     ========================================= */
  const copyEmailBtn = document.getElementById('copy-email-btn');
  const emailActionLabel = document.getElementById('email-action-label');

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async () => {
      const email = copyEmailBtn.dataset.email || '';
      if (!email) return;

      try {
        await navigator.clipboard.writeText(email);
      } catch {
        const input = document.createElement('input');
        input.value = email;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
      }

      if (emailActionLabel) emailActionLabel.textContent = 'COPIADO ✓';
      showToast('E-mail copiado para a área de transferência');
      setTimeout(() => {
        if (emailActionLabel) emailActionLabel.textContent = 'COPIAR';
      }, 2200);
    });
  }

  /* =========================================
     9. Scroll Reveal (IntersectionObserver)
     ========================================= */
  const revealEls = Array.from(document.querySelectorAll('.reveal'));

  if (reducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    revealEls.forEach((el) => revealObserver.observe(el));
  }

  /* =========================================
     10. Ano atual no rodapé
     ========================================= */
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* =========================================
     11. FX.j03 — Rede Neural Animada (Canvas)
         Loop contínuo + scrub/fade no scroll
     ========================================= */
  window.FX = window.FX || {};
  window.FX.j03 = function (container) {
    if (!container) return;
    const cv = container.querySelector('canvas');
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const rotulo = container.querySelector('.contador');
    const QUADROS = 90;
    const W = 360;
    const H = 260;
    const dpr = Math.min(2, window.devicePixelRatio || 1);

    cv.width = W * dpr;
    cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const camadas = [3, 6, 6, 3];
    const nos = camadas.flatMap((qtd, c) => {
      const x = 48 + (c / (camadas.length - 1)) * (W - 96);
      return Array.from({ length: qtd }, (_, i) => ({
        c,
        x,
        baseY: ((i + 1) / (qtd + 1)) * H,
        fase: c * 0.9 + i * 0.7
      }));
    });

    // Índices pré-calculados evitam indexOf() dentro do loop de 60fps
    const arestas = [];
    for (let i = 0; i < nos.length; i += 1) {
      for (let j = 0; j < nos.length; j += 1) {
        if (nos[j].c === nos[i].c + 1) {
          arestas.push({
            aIdx: i,
            bIdx: j,
            w: ((i * 5 + j * 11) % 9) / 9
          });
        }
      }
    }

    let pScroll = 0;
    let tempo = 0;
    let isVisible = true;
    let loopRafId = null;
    const pts = nos.map((n) => ({ x: n.x, y: n.baseY, fase: n.fase }));

    function envelope(p) {
      return Math.min(Math.max(p / 0.25, 0), 1) * Math.min(Math.max((1 - p) / 0.25, 0), 1);
    }

    function drawFrame(vis) {
      ctx.clearRect(0, 0, W, H);
      if (vis <= 0.01) return;

      const amp = 6 + pScroll * 10;
      for (let i = 0; i < nos.length; i += 1) {
        const n = nos[i];
        pts[i].y = n.baseY + Math.sin(tempo + n.fase) * amp;
      }

      ctx.lineWidth = 1;
      for (let idx = 0; idx < arestas.length; idx += 1) {
        const e = arestas[idx];
        const a = pts[e.aIdx];
        const b = pts[e.bIdx];
        const alpha = (0.14 + e.w * 0.35) * vis;
        ctx.strokeStyle = `rgba(210,255,0,${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();

        const t = (tempo * 0.35 + e.w + idx * 0.07) % 1;
        ctx.fillStyle = `rgba(255,255,255,${(0.85 * vis).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, 2, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = `rgba(210,255,0,${vis.toFixed(2)})`;
      for (let i = 0; i < pts.length; i += 1) {
        const n = pts[i];
        const r = Math.max(1.5, 3.5 + Math.sin(tempo * 1.8 + n.fase) * 1.4);
        ctx.beginPath();
        ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function loop() {
      if (!isVisible) {
        loopRafId = null;
        return;
      }
      tempo += 0.035;
      const vis = reducedMotion ? 1 : envelope(pScroll);
      const quadro = Math.min(QUADROS - 1, Math.max(0, Math.round(pScroll * (QUADROS - 1))));

      cv.style.opacity = vis.toFixed(3);
      cv.style.transform = `scale(${(0.85 + vis * 0.15).toFixed(3)})`;
      if (rotulo) {
        rotulo.textContent = reducedMotion
          ? `quadro ${QUADROS} de ${QUADROS}`
          : `quadro ${quadro + 1} de ${QUADROS}`;
      }

      drawFrame(vis);
      if (!reducedMotion) {
        loopRafId = requestAnimationFrame(loop);
      }
    }

    function atualizarScroll() {
      // Mede o container pai (não .fixo) para que pScroll avance de 0 a 1
      const r = container.getBoundingClientRect();
      const total = Math.max(1, container.offsetHeight - window.innerHeight);
      pScroll = Math.min(1, Math.max(0, -r.top / total));
    }

    function startLoop() {
      if (!loopRafId && isVisible) {
        loopRafId = requestAnimationFrame(loop);
      }
    }

    if ('IntersectionObserver' in window && !reducedMotion) {
      const visObserver = new IntersectionObserver(
        (entries) => {
          isVisible = entries[0].isIntersecting;
          if (isVisible) startLoop();
        },
        { rootMargin: '120px 0px' }
      );
      visObserver.observe(container);
    }

    window.addEventListener('scroll', atualizarScroll, { passive: true });
    window.addEventListener('resize', atualizarScroll, { passive: true });
    atualizarScroll();
    startLoop();
  };

  const redeNeuralSection = document.getElementById('rede-neural-section');
  if (redeNeuralSection) {
    window.FX.j03(redeNeuralSection);
  }
})();
