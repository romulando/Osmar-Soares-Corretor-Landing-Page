/**
 * ================================================================
 * OSMAR SOARES IMÓVEIS – script.js
 * Funcionalidades:
 *   1. Header com efeito de scroll
 *   2. Menu mobile
 *   3. Scroll suave
 *   4. Animações reveal ao rolar
 *   5. Linha dourada animada no hero
 *   6. Filtro de imóveis
 *   7. Botão voltar ao topo
 *   8. WhatsApp flutuante (HTML)
 * ================================================================
 */

(function () {
  'use strict';

  /* ----------------------------------------------------------------
     SELETORES
  ---------------------------------------------------------------- */
  const header      = document.getElementById('header');
  const menuToggle  = document.getElementById('menuToggle');
  const mobileMenu  = document.getElementById('mobileMenu');
  const backToTop   = document.getElementById('backToTop');
  const heroDivider = document.querySelector('.hero__divider');
  const filterBtns  = document.querySelectorAll('.filter-btn');
  const propCards   = document.querySelectorAll('#propertiesGrid .property-card');
  const mobileLinks = document.querySelectorAll('.mobile-menu__link');

  /* ================================================================
     1. HEADER – efeito ao rolar
  ================================================================ */
  function onScroll() {
    const scrollY = window.scrollY || window.pageYOffset;

    // Header com fundo sólido após 60px
    header.classList.toggle('header--scrolled', scrollY > 60);

    // Botão voltar ao topo
    backToTop.classList.toggle('visible', scrollY > 500);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // Executar na carga inicial

  /* ================================================================
     2. MENU MOBILE
  ================================================================ */
  function openMenu() {
    mobileMenu.classList.add('is-open');
    menuToggle.classList.add('is-open');
    menuToggle.setAttribute('aria-expanded', 'true');
    menuToggle.setAttribute('aria-label', 'Fechar menu');
    document.body.style.overflow = 'hidden'; // Trava scroll do body
  }

  function closeMenu() {
    mobileMenu.classList.remove('is-open');
    menuToggle.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Abrir menu');
    document.body.style.overflow = '';
  }

  menuToggle.addEventListener('click', function () {
    const isOpen = mobileMenu.classList.contains('is-open');
    isOpen ? closeMenu() : openMenu();
  });

  // Fechar ao clicar nos links do menu mobile
  mobileLinks.forEach(function (link) {
    link.addEventListener('click', closeMenu);
  });

  // Fechar ao clicar no botão CTA do menu mobile
  const mobileCta = mobileMenu.querySelector('.mobile-menu__cta');
  if (mobileCta) mobileCta.addEventListener('click', closeMenu);

  // Fechar com ESC
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && mobileMenu.classList.contains('is-open')) {
      closeMenu();
      menuToggle.focus();
    }
  });

  /* ================================================================
     3. SCROLL SUAVE para âncoras internas
  ================================================================ */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;

      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      e.preventDefault();

      const headerH = header.offsetHeight || 72;
      const targetY = targetEl.getBoundingClientRect().top + window.scrollY - headerH;

      window.scrollTo({ top: targetY, behavior: 'smooth' });
    });
  });

  /* ================================================================
     4. BOTÃO VOLTAR AO TOPO
  ================================================================ */
  if (backToTop) {
    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ================================================================
     5. REVEAL – animações ao rolar
  ================================================================ */
  const revealEls = document.querySelectorAll('.reveal');

  // IntersectionObserver para performance
  const revealObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          revealObserver.unobserve(entry.target); // Observar apenas uma vez
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px',
    }
  );

  revealEls.forEach(function (el) {
    revealObserver.observe(el);
  });

  /* ================================================================
     6. LINHA DOURADA DO HERO (assinatura visual)
  ================================================================ */
  if (heroDivider) {
    // Anima assim que a página carrega (já no viewport)
    const dividerObserver = new IntersectionObserver(
      function (entries) {
        if (entries[0].isIntersecting) {
          // Pequeno delay para deixar o título aparecer primeiro
          setTimeout(function () {
            heroDivider.classList.add('animated');
          }, 300);
          dividerObserver.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    dividerObserver.observe(heroDivider);
  }

  /* ================================================================
     7. FILTRO DE IMÓVEIS
  ================================================================ */
  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      // Atualizar estado dos botões
      filterBtns.forEach(function (b) {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      this.classList.add('active');
      this.setAttribute('aria-pressed', 'true');

      const filter = this.getAttribute('data-filter');

      propCards.forEach(function (card) {
        const tipo    = card.getAttribute('data-tipo');
        const negocio = card.getAttribute('data-negocio');

        let show = false;

        if (filter === 'todos') {
          show = true;
        } else if (filter === 'venda' || filter === 'aluguel') {
          show = negocio === filter;
        } else if (filter === 'casa' || filter === 'apartamento') {
          show = tipo === filter;
        }

        if (show) {
          card.classList.remove('hidden');
          // Re-animar ao aparecer
          card.classList.remove('revealed');
          void card.offsetWidth; // Força reflow
          revealObserver.observe(card);
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });

  /* ================================================================
     8. EFEITO DE DESTAQUE NOS CARDS (hover com cursor personalizado)
  ================================================================ */
  propCards.forEach(function (card) {
    card.addEventListener('mouseenter', function () {
      this.style.willChange = 'transform';
    });
    card.addEventListener('mouseleave', function () {
      this.style.willChange = '';
    });
  });

  /* ================================================================
     9. ATUALIZAR LINKS ATIVOS NO NAV ao rolar
  ================================================================ */
  const sections   = document.querySelectorAll('main > section[id]');
  const navLinks   = document.querySelectorAll('.nav__link');

  const sectionObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          navLinks.forEach(function (link) {
            const href = link.getAttribute('href');
            link.classList.toggle('nav__link--active', href === '#' + id);
          });
        }
      });
    },
    {
      rootMargin: '-40% 0px -55% 0px',
    }
  );

  sections.forEach(function (section) {
    sectionObserver.observe(section);
  });

  /* ================================================================
     10. LAZY LOAD de imagens (fallback para browsers sem suporte nativo)
  ================================================================ */
  if ('loading' in HTMLImageElement.prototype === false) {
    const lazyImgs = document.querySelectorAll('img[loading="lazy"]');
    const imgObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          const img = entry.target;
          img.src = img.src; // Re-trigger
          imgObserver.unobserve(img);
        }
      });
    });
    lazyImgs.forEach(function (img) { imgObserver.observe(img); });
  }

  /* ================================================================
     INIT – Confirmar carregamento
  ================================================================ */
  console.log('✅ Osmar Soares Imóveis – script carregado com sucesso.');
})();