/* ==========================================================================
   Cupom Livre — v2 · comportamento
   Vanilla JS, sem dependências. Todo o conteúdo é legível sem JavaScript:
   as animações só enriquecem o que já está no HTML.
   ========================================================================== */
(function () {
  "use strict";

  // Marca para a rede de segurança do <head>: se este arquivo não carregar,
  // o script inline libera o conteúdo que depende de animação.
  window.cupomLivreReady = true;

  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const shot = document.querySelector(".shot-frame");
  if (shot) {
    const controls = shot.parentElement.querySelector(".shot-controls");
    const caption = shot.parentElement.querySelector("figcaption span");
    const [first, second, toggle] = controls.querySelectorAll("button");
    const result = shot.querySelector(".shot-result");
    let active = false;
    let playing = !reduceMotion.matches;
    let visible = false;
    let timer;
    function display(showResult) {
      active = showResult;
      shot.querySelector("picture").setAttribute("aria-hidden", String(active));
      result.setAttribute("aria-hidden", String(!active));
      first.setAttribute("aria-pressed", String(!active));
      second.setAttribute("aria-pressed", String(active));
      caption.textContent = active ? "Exemplo de cupom aplicado" : "Coleta automática de cupons";
    }
    function schedule() {
      clearInterval(timer);
      toggle.textContent = playing ? "Ⅱ" : "▶";
      toggle.setAttribute("aria-label", playing ? "Pausar apresentação" : "Iniciar apresentação");
      if (playing && visible && !document.hidden) timer = setInterval(() => display(!active), 5500);
    }
    result.decode().then(() => {
      controls.hidden = false;
      [first, second].forEach(button => button.addEventListener("click", () => {
        playing = false;
        display(button === second);
        schedule();
      }));
      toggle.addEventListener("click", () => { playing = !playing; schedule(); });
      document.addEventListener("visibilitychange", schedule);
      reduceMotion.addEventListener("change", () => { playing = !reduceMotion.matches; schedule(); });
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        schedule();
      }).observe(shot);
    }).catch(() => { /* A primeira imagem permanece disponível. */ });
  }
  var header = document.querySelector("[data-header]");
  var headerOffset = function () {
    return header ? header.offsetHeight : 72;
  };

  /* ----------------------------------------------------------------------
     1. Tema claro / escuro
     ---------------------------------------------------------------------- */
  var themeButton = document.querySelector("[data-theme-toggle]");
  var THEME_KEY = "cupom-livre:theme";

  function paintTheme(theme) {
    var isDark = theme === "dark";
    root.setAttribute("data-theme", theme);

    if (themeButton) {
      themeButton.setAttribute("aria-pressed", String(isDark));
    }

    document.querySelectorAll("[data-theme-icon]").forEach(function (svg) {
      // Em SVGElement a propriedade .hidden não reflete o atributo: usar atributo.
      var shouldHide = (svg.getAttribute("data-theme-icon") === "sun") !== isDark;
      if (shouldHide) svg.setAttribute("hidden", "");
      else svg.removeAttribute("hidden");
    });

    var meta = document.querySelector('meta[name="theme-color"]:not([media])');
    if (meta) meta.setAttribute("content", isDark ? "#070c18" : "#f7f9fe");
  }

  if (themeButton) {
    paintTheme(root.getAttribute("data-theme") || "light");

    themeButton.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      paintTheme(next);
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch (error) {
        /* modo privado: segue só em memória */
      }
    });

    // Se o usuário nunca escolheu, acompanha a preferência do sistema.
    var onSchemeChange = function (event) {
      var stored = null;
      try {
        stored = localStorage.getItem(THEME_KEY);
      } catch (error) {}
      if (!stored) paintTheme(event.matches ? "dark" : "light");
    };
    if (typeof reduceMotion.addEventListener === "function") {
      window
        .matchMedia("(prefers-color-scheme: dark)")
        .addEventListener("change", onSchemeChange);
    }
  }

  /* ----------------------------------------------------------------------
     2. Cabeçalho fixo + barra de progresso de leitura
     ---------------------------------------------------------------------- */
  var progressBar = document.querySelector("[data-progress]");
  var ticking = false;

  function onScrollFrame() {
    ticking = false;

    if (header) {
      header.classList.toggle("is-stuck", window.scrollY > 6);
    }

    if (progressBar) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      progressBar.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
    }

    highlightCurrentSection();
  }

  function requestScrollFrame() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(onScrollFrame);
  }

  window.addEventListener("scroll", requestScrollFrame, { passive: true });
  window.addEventListener("resize", requestScrollFrame, { passive: true });

  /* ----------------------------------------------------------------------
     3. Marcação da seção atual (menu e índice)
     ---------------------------------------------------------------------- */
  var spySections = Array.prototype.slice.call(
    document.querySelectorAll("[data-spy-section]")
  );
  var spyLinks = Array.prototype.slice.call(
    document.querySelectorAll("[data-spy]")
  );

  function marcarAtivo(id) {
    spyLinks.forEach(function (link) {
      var ativo = link.getAttribute("data-spy") === id;
      link.classList.toggle("is-active", ativo);
      if (ativo) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  // Rolagem controlada por nós: o salto nativo errava o alvo quando o
  // elemento tinha scroll-margin e o cabeçalho era fixo.
  var rolagemSuave = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  Array.prototype.forEach.call(
    document.querySelectorAll('a[href^="#"]'),
    function (link) {
      var href = link.getAttribute("href");
      if (href === "#" || link.classList.contains("skip-link")) return;

      link.addEventListener("click", function (event) {
        var alvo = document.getElementById(href.slice(1));
        if (!alvo) return;

        event.preventDefault();
        if (link.hasAttribute("data-spy")) marcarAtivo(alvo.id);

        var topo =
          alvo.getBoundingClientRect().top + window.scrollY - (headerOffset() + 24);

        window.scrollTo({
          top: Math.max(0, topo),
          behavior: rolagemSuave ? "smooth" : "auto"
        });

        if (window.history && window.history.pushState) {
          window.history.pushState(null, "", "#" + alvo.id);
        }
      });
    }
  );

  function highlightCurrentSection() {
    if (!spySections.length || !spyLinks.length) return;

    // Medida no viewport: imune a ancestrais posicionados (offsetTop variava
    // com o offsetParent e destacava a seção errada).
    var line = headerOffset() + 96;
    var currentId = null;

    for (var i = 0; i < spySections.length; i += 1) {
      var topo = spySections[i].getBoundingClientRect().top;
      if (topo <= line) currentId = spySections[i].id;
    }

    // No fim da página, marca a última seção.
    if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 4) {
      currentId = spySections[spySections.length - 1].id;
    }

    marcarAtivo(currentId);
  }

  /* ----------------------------------------------------------------------
     4. Menu mobile
     ---------------------------------------------------------------------- */
  var navToggle = document.querySelector("[data-nav-toggle]");
  var mobileNav = document.querySelector("[data-mobile-nav]");

  function closeNav() {
    if (!navToggle || !mobileNav) return;
    mobileNav.hidden = true;
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Abrir menu de navegação");
  }

  if (navToggle && mobileNav) {
    navToggle.addEventListener("click", function () {
      var willOpen = mobileNav.hidden;
      mobileNav.hidden = !willOpen;
      navToggle.setAttribute("aria-expanded", String(willOpen));
      navToggle.setAttribute(
        "aria-label",
        willOpen ? "Fechar menu de navegação" : "Abrir menu de navegação"
      );
      if (willOpen) {
        var firstLink = mobileNav.querySelector("a");
        if (firstLink) firstLink.focus({ preventScroll: true });
      }
    });

    mobileNav.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeNav();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !mobileNav.hidden) {
        closeNav();
        navToggle.focus({ preventScroll: true });
      }
    });

    window.addEventListener(
      "resize",
      function () {
        if (window.innerWidth > 900) closeNav();
      },
      { passive: true }
    );
  }

  /* ----------------------------------------------------------------------
     5. Entrada suave dos blocos
     ---------------------------------------------------------------------- */
  var revealItems = Array.prototype.slice.call(document.querySelectorAll(".reveal"));

  if ("IntersectionObserver" in window && revealItems.length) {
    if (reduceMotion.matches) {
      revealItems.forEach(function (item) {
        item.classList.add("is-in");
      });
    } else {
      var revealObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-in");
            revealObserver.unobserve(entry.target);
          });
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
      );

      revealItems.forEach(function (item, index) {
        item.style.setProperty("--reveal-delay", Math.min(index % 3, 2) * 70 + "ms");
        revealObserver.observe(item);
      });
    }
  } else {
    revealItems.forEach(function (item) {
      item.classList.add("is-in");
    });
  }

  /* ----------------------------------------------------------------------
     6. Abas de plataforma (acessíveis, com teclado)
     ---------------------------------------------------------------------- */
  Array.prototype.forEach.call(
    document.querySelectorAll("[data-tabs]"),
    function (group) {
      var tabs = Array.prototype.slice.call(
        group.querySelectorAll('[role="tab"]')
      );
      var panels = Array.prototype.slice.call(
        group.querySelectorAll('[role="tabpanel"]')
      );
      if (!tabs.length) return;

      function select(index, moveFocus) {
        tabs.forEach(function (tab, i) {
          var isCurrent = i === index;
          tab.setAttribute("aria-selected", String(isCurrent));
          tab.tabIndex = isCurrent ? 0 : -1;
        });
        panels.forEach(function (panel, i) {
          panel.hidden = i !== index;
        });
        if (moveFocus && tabs[index]) tabs[index].focus();
      }

      tabs.forEach(function (tab, index) {
        tab.addEventListener("click", function () {
          select(index, false);
        });

        tab.addEventListener("keydown", function (event) {
          var target = null;
          if (event.key === "ArrowRight") target = (index + 1) % tabs.length;
          else if (event.key === "ArrowLeft")
            target = (index - 1 + tabs.length) % tabs.length;
          else if (event.key === "Home") target = 0;
          else if (event.key === "End") target = tabs.length - 1;

          if (target === null) return;
          event.preventDefault();
          select(target, true);
        });
      });

      select(0, false);
    }
  );

  /* ----------------------------------------------------------------------
     7. Ano do rodapé
     ---------------------------------------------------------------------- */
  document.querySelectorAll("[data-year]").forEach(function (node) {
    node.textContent = String(new Date().getFullYear());
  });

  /* ----------------------------------------------------------------------
     8. Estado inicial
     ---------------------------------------------------------------------- */
  requestScrollFrame();
})();
