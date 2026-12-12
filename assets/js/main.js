/* =============================================================
   Logist — 个人主页交互
   原生 JS，无依赖。所有效果在 prefers-reduced-motion 下自动降级。
   ============================================================= */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) {
    return Array.prototype.slice.call((ctx || document).querySelectorAll(sel));
  };

  /* 标记 JS 可用，CSS 才会启用「进场前隐藏」 */
  document.documentElement.classList.add("js");

  /* ---------------- 年份 ---------------- */
  var yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------------- 导航：滚动状态 + 进度条 ---------------- */
  var header = $("#siteHeader");
  var progressBar = $("#progressBar");
  var ticking = false;

  function onScroll() {
    var y = window.pageYOffset || document.documentElement.scrollTop;
    if (header) header.classList.toggle("is-scrolled", y > 12);

    if (progressBar) {
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var pct = max > 0 ? Math.min(100, (y / max) * 100) : 0;
      progressBar.style.width = pct + "%";
    }
    ticking = false;
  }

  window.addEventListener(
    "scroll",
    function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(onScroll);
      }
    },
    { passive: true }
  );
  onScroll();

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
      if (window.innerWidth > 900) setMenu(false);
    });
  }

  /* ---------------- 滚动进场 + 逐个延迟 ---------------- */
  var revealEls = $$("[data-reveal]");

  function reveal(el) {
    el.classList.add("is-visible");
    // 一个区块里可能有多个数字（比如统计卡片），全部触发
    $$("[data-count]", el).forEach(function (n) {
      if (!n.dataset.done) countUp(n);
    });
  }

  if ("IntersectionObserver" in window && !reduceMotion) {
    // 同一屏内相邻元素错开 70ms，看起来更自然
    revealEls.forEach(function (el) {
      var siblings = el.parentElement ? $$("[data-reveal]", el.parentElement) : [el];
      var i = siblings.indexOf(el);
      if (i > 0) el.style.setProperty("--delay", Math.min(i * 70, 350) + "ms");
    });

    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            reveal(entry.target);
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(reveal);
  }

  /* ---------------- 数字滚动 ---------------- */
  function countUp(el) {
    el.dataset.done = "1";
    var target = parseInt(el.dataset.count, 10) || 0;
    if (reduceMotion || target === 0) {
      el.textContent = String(target);
      return;
    }
    var duration = 1300;
    var start = null;

    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * eased));
      if (p < 1) window.requestAnimationFrame(step);
      else el.textContent = String(target);
    }
    window.requestAnimationFrame(step);
  }

  /* ---------------- 首屏打字效果 ---------------- */
  var typedEl = $("#typedRole");
  var roles = ["全栈开发者", "TypeScript / React 爱好者", "把想法做成产品的人"];

  if (typedEl) {
    if (reduceMotion) {
      typedEl.textContent = roles[0];
    } else {
      var roleIdx = 0;
      var charIdx = 0;
      var deleting = false;

      var tick = function () {
        var word = roles[roleIdx];
        charIdx += deleting ? -1 : 1;
        typedEl.textContent = word.slice(0, charIdx);

        var wait = deleting ? 45 : 110;
        if (!deleting && charIdx === word.length) {
          wait = 2100;
          deleting = true;
        } else if (deleting && charIdx === 0) {
          deleting = false;
          roleIdx = (roleIdx + 1) % roles.length;
          wait = 420;
        }
        window.setTimeout(tick, wait);
      };
      window.setTimeout(tick, 600);
    }
  }

  /* ---------------- 首屏光晕跟随鼠标 ---------------- */
  var hero = $(".hero");
  var glow = $("#heroGlow");
  var finePointer = window.matchMedia("(pointer: fine)").matches;

  if (hero && glow && finePointer && !reduceMotion) {
    var glowFrame = null;
    hero.addEventListener("mousemove", function (e) {
      if (glowFrame) return;
      glowFrame = window.requestAnimationFrame(function () {
        var r = hero.getBoundingClientRect();
        hero.style.setProperty("--mx", e.clientX - r.left + "px");
        hero.style.setProperty("--my", e.clientY - r.top + "px");
        glowFrame = null;
      });
    });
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
          if (isActive) a.setAttribute("aria-current", "true");
          else a.removeAttribute("aria-current");
        });
      },
      { threshold: [0, 0.15, 0.35, 0.6, 0.9], rootMargin: "-15% 0px -45% 0px" }
    );
    sections.forEach(function (s) { navObserver.observe(s); });
  }

  /* ---------------- 复制邮箱 ---------------- */
  var copyBtn = $("#copyMail");
  if (copyBtn) {
    var label = copyBtn.querySelector(".btn-copy-label");
    var originalText = label ? label.textContent : "";
    var resetTimer = null;

    copyBtn.addEventListener("click", function () {
      var mail = copyBtn.dataset.mail || "";
      var done = function () {
        copyBtn.classList.add("is-copied");
        if (label) label.textContent = "已复制";
        window.clearTimeout(resetTimer);
        resetTimer = window.setTimeout(function () {
          copyBtn.classList.remove("is-copied");
          if (label) label.textContent = originalText;
        }, 2000);
      };

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(mail).then(done).catch(fallbackCopy);
      } else {
        fallbackCopy();
      }

      function fallbackCopy() {
        var ta = document.createElement("textarea");
        ta.value = mail;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); done(); } catch (err) { /* 忽略 */ }
        document.body.removeChild(ta);
      }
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
})();