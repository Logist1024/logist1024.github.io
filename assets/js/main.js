/* =============================================================
   Logist — 个人主页交互
   原生 JS，无依赖。所有效果在 prefers-reduced-motion 下自动降级。
   ============================================================= */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var scrollBehavior = reduceMotion ? "auto" : "smooth";
  var DESKTOP_MIN = 1024;
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) {
    return Array.prototype.slice.call((ctx || document).querySelectorAll(sel));
  };

  /* ---------------- 年份 ---------------- */
  var yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------------- 屏幕阅读器播报 ---------------- */
  var liveStatus = $("#liveStatus");
  var announceTimer = 0;

  function announce(message) {
    if (!liveStatus || !message) return;
    window.clearTimeout(announceTimer);
    liveStatus.textContent = "";
    announceTimer = window.setTimeout(function () {
      liveStatus.textContent = message;
    }, 60);
  }

  /* ---------------- 复制文本（带降级方案） ---------------- */
  function fallbackCopy(text, done) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-9999px";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
    document.body.removeChild(ta);
    done(ok);
  }

  function copyText(text, done) {
    if (!text) { done(false); return; }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(
        function () { done(true); },
        function () { fallbackCopy(text, done); }
      );
    } else {
      fallbackCopy(text, done);
    }
  }

  /* ---------------- 顶栏高度 → CSS 变量 ----------------
     固定定位的菜单 / 进度条 / 滚动锚点都要跟着顶栏走。 */
  var topbar = document.getElementById("topbar");

  function syncTopbar() {
    if (!topbar) return;
    var rect = topbar.getBoundingClientRect();
    var mobile = window.innerWidth < DESKTOP_MIN;
    document.documentElement.style.setProperty(
      "--sidebar-w",
      mobile ? "0px" : Math.round(rect.width) + "px"
    );
    document.documentElement.style.setProperty(
      "--topbar-h",
      mobile ? Math.round(rect.height) + "px" : "0px"
    );
  }

  /* ---------------- 元素引用 ---------------- */
  var header = $("#siteHeader");
  var progressBar = $("#progressBar");
  var floatDock = $("#floatDock");
  var floatTop = $("#floatTop");
  var homeView = $("#homeView");
  var linksView = $("#linksView");
  var siteFooter = $(".site-footer");
  var brandText = $(".site-header .brand-text");
  var skipLink = $(".skip-link");
  var ticking = false;

  /* ---------------- 滚动状态 / 进度条 / 浮动按钮 ---------------- */
  function onScroll() {
    var y = window.pageYOffset || document.documentElement.scrollTop;
    if (header) header.classList.toggle("is-scrolled", y > 12);

    if (progressBar) {
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var pct = max > 0 ? Math.min(1, y / max) : 0;
      progressBar.style.transform = "scaleX(" + pct + ")";
    }

    if (floatDock) floatDock.classList.toggle("is-shown", y > 480);

    if (brandText) {
      var linksOpen = linksView ? !linksView.hidden : false;
      brandText.classList.toggle("is-active", linksOpen || y < 80);
    }

    ticking = false;
  }

  function requestScrollUpdate() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(onScroll);
    }
  }

  syncTopbar();
  window.addEventListener("resize", function () {
    syncTopbar();
    requestScrollUpdate();
  });
  window.addEventListener("load", syncTopbar);
  window.addEventListener("scroll", requestScrollUpdate, { passive: true });
  onScroll();

  /* ---------------- 回到顶部 ---------------- */
  if (floatTop) {
    floatTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: scrollBehavior });
    });
  }

  /* ---------------- 移动端菜单 ---------------- */
  var toggle = $("#navToggle");
  var mobileNav = $("#mobileNav");

  function setMenu(open) {
    if (!toggle || !mobileNav) return;
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", open ? "关闭菜单" : "打开菜单");
    mobileNav.classList.toggle("is-open", open);
    document.body.style.overflow = open ? "hidden" : "";
  }

  if (toggle && mobileNav) {
    toggle.addEventListener("click", function () {
      setMenu(toggle.getAttribute("aria-expanded") !== "true");
    });
    $$("a", mobileNav).forEach(function (a) {
      a.addEventListener("click", function () { setMenu(false); });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setMenu(false);
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth >= DESKTOP_MIN) setMenu(false);
    });
  }

  /* ---------------- 滚动进场 + 逐个延迟 ---------------- */
  var revealEls = $$("[data-reveal]");

  if ("IntersectionObserver" in window && !reduceMotion) {
    // 同一屏内相邻元素错开 50ms，看起来自然一点
    revealEls.forEach(function (el) {
      var siblings = el.parentElement ? $$("[data-reveal]", el.parentElement) : [el];
      var i = siblings.indexOf(el);
      if (i > 0) el.style.setProperty("--delay", Math.min(i * 50, 250) + "ms");
    });

    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------------- 导航高亮当前区块 ---------------- */
  var navLinks = $$(".nav-link").filter(function (a) {
    return a.getAttribute("href") && a.getAttribute("href").charAt(0) === "#";
  });
  var sections = navLinks
    .map(function (a) { return document.getElementById(a.getAttribute("href").slice(1)); })
    .filter(Boolean);

  if (sections.length && "IntersectionObserver" in window) {
    var visible = new Map();

    var navObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          visible.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        });

        var bestId = null;
        var bestRatio = 0;
        visible.forEach(function (ratio, id) {
          if (ratio > bestRatio) { bestRatio = ratio; bestId = id; }
        });

        navLinks.forEach(function (a) {
          var isActive = bestId && a.getAttribute("href") === "#" + bestId;
          a.classList.toggle("is-active", !!isActive);
          if (isActive) a.setAttribute("aria-current", "location");
          else a.removeAttribute("aria-current");
        });
      },
      { threshold: [0, 0.15, 0.35, 0.6, 0.9], rootMargin: "-15% 0px -45% 0px" }
    );
    sections.forEach(function (s) { navObserver.observe(s); });
  }

  /* ---------------- 复制邮箱（与发邮件是两个明确的操作） ---------------- */
  var copyBtn = $(".mail-copy");
  if (copyBtn) {
    var mailResetTimer = null;
    var mail = copyBtn.dataset.mail || copyBtn.textContent.trim();
    var mailLabel = "复制邮箱地址 " + mail;
    var mailText = $(".mail-copy__text", copyBtn);
    var mailTextIdle = mailText ? mailText.textContent : "复制邮箱";
    copyBtn.setAttribute("aria-label", mailLabel);

    copyBtn.addEventListener("click", function () {
      copyText(mail, function (ok) {
        if (!ok) {
          announce("复制失败，请手动选择邮箱地址");
          return;
        }
        copyBtn.classList.add("is-copied");
        if (mailText) mailText.textContent = "已复制";
        copyBtn.setAttribute("aria-label", "已复制邮箱地址 " + mail);
        announce("邮箱地址已复制");
        window.clearTimeout(mailResetTimer);
        mailResetTimer = window.setTimeout(function () {
          copyBtn.classList.remove("is-copied");
          if (mailText) mailText.textContent = mailTextIdle;
          copyBtn.setAttribute("aria-label", mailLabel);
        }, 1800);
      });
    });
  }

  /* ---------------- 平滑滚动（兼容不支持 scroll-behavior 的浏览器） ---------------- */
  if (!("scrollBehavior" in document.documentElement.style) && !reduceMotion) {
    $$('a[href^="#"]').forEach(function (a) {
      a.addEventListener("click", function (e) {
        var id = a.getAttribute("href");
        if (!id || id === "#") return;
        var target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        var top = target.getBoundingClientRect().top + window.pageYOffset - 80;
        window.scrollTo({ top: top, behavior: "smooth" });
      });
    });
  }

  /* ---------------- 网址导航视图：与首页视图切换（侧栏/顶栏保持不动） ---------------- */
  (function () {
    if (!homeView || !linksView) return;

    var triggers = $$(".js-open-nav");
    var searchInput = $("#quickSearch");
    var linksTools = $("#linksTools");
    var filterGroup = $("#filterGroup");
    var filterChips = $$(".filter-chip", linksView);
    var cards = $$(".quick-card", linksView);
    /* 官网图标加载失败时，回退到原来的字母/文字标识 */
    $$(".quick-card__icon img", linksView).forEach(function (img) {
      function useFallback() {
        var icon = img.parentElement;
        if (icon) icon.classList.add("is-fallback");
      }
      img.addEventListener("error", useFallback);
      if (img.complete && !img.naturalWidth) useFallback();
    });
    var emptyState = $("#quickEmpty");
    var resetBtn = $("#quickReset");
    var linksHeading = $("#linksTitle");
    var homeMain = $("#main");

    var activeCat = "all";
    var query = "";
    var currentView = "home";

    /* 进场时逐个错开 */
    cards.forEach(function (card, i) { card.style.setProperty("--i", String(i)); });

    function norm(s) {
      return (s || "").toLowerCase().replace(/\s+/g, " ").trim();
    }

    /* data-cat 支持空格分隔的多个分类，如 "friend partner" */
    function catsOf(card) {
      return (card.dataset.cat || "").split(/\s+/).filter(Boolean);
    }

    function fillCounts() {
      var counts = { all: cards.length };
      cards.forEach(function (card) {
        catsOf(card).forEach(function (cat) {
          counts[cat] = (counts[cat] || 0) + 1;
        });
      });
      $$(".chip-count", linksView).forEach(function (el) {
        var key = el.getAttribute("data-count");
        if (key && counts[key] != null) el.textContent = String(counts[key]);
      });
      var categoriesWithEntries = 0;
      filterChips.forEach(function (chip) {
        var key = chip.getAttribute("data-filter");
        if (key && key !== "all") {
          var hasEntries = !!counts[key];
          chip.disabled = !hasEntries;
          /* 空分类不占位置；只保留真正有内容的分类 */
          chip.hidden = !hasEntries;
          if (hasEntries) categoriesWithEntries++;
        }
      });
      /* 只有一个入口时不需要搜索/筛选；以后卡片多了会自动出现 */
      if (linksTools) linksTools.hidden = cards.length < 2;
      if (filterGroup) filterGroup.hidden = categoriesWithEntries < 2;
    }

    function apply(shouldAnnounce) {
      var q = norm(query);
      var shown = 0;
      cards.forEach(function (card) {
        var okCat = activeCat === "all" || catsOf(card).indexOf(activeCat) !== -1;
        var okQuery = !q || norm(card.dataset.text).indexOf(q) !== -1;
        var isVisible = okCat && okQuery;
        card.hidden = !isVisible;
        if (isVisible) shown++;
      });
      if (emptyState) emptyState.hidden = shown !== 0;
      if (shouldAnnounce) announce("显示 " + shown + " 个链接");
    }

    function setChips(cat) {
      filterChips.forEach(function (b) {
        var on = b.getAttribute("data-filter") === cat;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
    }

    function syncLocation(toLinks) {
      if (window.location.protocol === "file:") return;
      try {
        if (toLinks) {
          if (window.location.hash !== "#links") {
            window.history.pushState(null, "", "#links");
          }
        } else if (window.location.hash === "#links") {
          window.history.pushState(null, "", window.location.pathname + window.location.search);
        }
      } catch (err) {
        /* 个别环境不允许修改历史记录时忽略 */
      }
    }

    function show(view, options) {
      options = options || {};
      var toLinks = view === "links";
      if (toLinks === (currentView === "links")) return;
      currentView = toLinks ? "links" : "home";

      linksView.hidden = !toLinks;
      homeView.hidden = toLinks;
      /* 页脚只属于首页，导航页不显示 */
      if (siteFooter) siteFooter.hidden = toLinks;
      if (skipLink) skipLink.setAttribute("href", toLinks ? "#linksMain" : "#main");

      triggers.forEach(function (btn) {
        btn.classList.toggle("is-active", toLinks);
        if (toLinks) btn.setAttribute("aria-current", "page");
        else btn.removeAttribute("aria-current");
      });
      if (toLinks) {
        navLinks.forEach(function (a) {
          a.classList.remove("is-active");
          a.removeAttribute("aria-current");
        });
      }

      if (options.updateHash !== false) syncLocation(toLinks);
      if (toLinks) apply(false);

      var menuToggle = $("#navToggle");
      if (menuToggle && menuToggle.getAttribute("aria-expanded") === "true") menuToggle.click();

      if (options.scroll !== false) {
        window.scrollTo({ top: 0, behavior: scrollBehavior });
      }
      requestScrollUpdate();

      if (options.focus) {
        var focusTarget = toLinks ? linksHeading : homeMain;
        if (focusTarget && typeof focusTarget.focus === "function") {
          window.requestAnimationFrame(function () {
            focusTarget.focus({ preventScroll: true });
          });
        }
      }

      if (options.announce !== false) {
        announce(toLinks ? "已打开网站导航" : "已返回首页");
      }
    }

    triggers.forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        show("links", { focus: true });
      });
    });

    /* 顶栏 / 页脚 logo：在导航页时先切回首页再回到顶部 */
    var brandLinks = $$(".site-header .brand, .site-footer .brand");
    brandLinks.forEach(function (a) {
      a.addEventListener("click", function (e) {
        if (linksView.hidden) return;
        e.preventDefault();
        show("home", { focus: true });
      });
    });

    /* 顶栏 / 移动端菜单的区块锚点：先切回首页，再滚到对应区块 */
    var sectionLinks = $$('.site-header .nav-link[href^="#"], .mobile-nav a[href^="#"]');
    sectionLinks.forEach(function (a) {
      a.addEventListener("click", function (e) {
        if (linksView.hidden) return;
        e.preventDefault();
        var id = a.getAttribute("href");
        var target = id && id !== "#" ? document.querySelector(id) : null;
        show("home", { scroll: false, focus: false, announce: false });
        window.requestAnimationFrame(function () {
          if (target) target.scrollIntoView({ behavior: scrollBehavior, block: "start" });
          else window.scrollTo({ top: 0, behavior: scrollBehavior });
        });
      });
    });

    if (searchInput) {
      searchInput.addEventListener("input", function () {
        query = searchInput.value;
        apply(false);
      });
      /* 输入框里先按 Esc 清空搜索，再按一次才返回首页 */
      searchInput.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && searchInput.value) {
          e.stopPropagation();
          searchInput.value = "";
          query = "";
          apply(true);
        }
      });
    }

    filterChips.forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeCat = btn.getAttribute("data-filter") || "all";
        setChips(activeCat);
        apply(true);
      });
    });

    function reset() {
      activeCat = "all";
      query = "";
      if (searchInput) searchInput.value = "";
      setChips("all");
      apply(true);
      if (searchInput) searchInput.focus();
    }
    if (resetBtn) resetBtn.addEventListener("click", reset);

    document.addEventListener("keydown", function (e) {
      if (linksView.hidden) return;

      if (e.key === "Escape") {
        e.preventDefault();
        show("home", { focus: true });
        return;
      }

      var tag = (e.target && e.target.tagName) || "";
      if (e.key === "/" && searchInput && linksTools && !linksTools.hidden &&
          !/^(INPUT|TEXTAREA|SELECT)$/.test(tag)) {
        e.preventDefault();
        if (searchInput) {
          searchInput.focus();
          searchInput.select();
        }
      }
    });

    /* 一键复制链接 */
    $$(".quick-card__copy", linksView).forEach(function (btn) {
      var timer = null;
      var baseLabel = btn.getAttribute("aria-label") || "复制链接";
      btn.addEventListener("click", function () {
        copyText(btn.dataset.url || "", function (ok) {
          if (!ok) {
            announce("复制失败，请手动复制链接");
            return;
          }
          btn.classList.add("is-copied");
          btn.setAttribute("aria-label", "已复制");
          announce((btn.dataset.name ? btn.dataset.name + " " : "") + "链接已复制");
          window.clearTimeout(timer);
          timer = window.setTimeout(function () {
            btn.classList.remove("is-copied");
            btn.setAttribute("aria-label", baseLabel);
          }, 1800);
        });
      });
    });

    function syncFromLocation() {
      var toLinks = window.location.hash === "#links";
      if (toLinks === (currentView === "links")) return;
      show(toLinks ? "links" : "home", {
        updateHash: false,
        scroll: false,
        focus: false,
        announce: false
      });
    }

    window.addEventListener("popstate", syncFromLocation);
    window.addEventListener("hashchange", syncFromLocation);

    fillCounts();
    apply(false);

    /* 直接访问 #links 时打开导航页 */
    if (window.location.hash === "#links") {
      show("links", { updateHash: false, scroll: false, focus: false, announce: false });
    }
  })();
})();
