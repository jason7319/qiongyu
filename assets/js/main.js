/* 琼宇数据官网 · 交互脚本 */
(function () {
  "use strict";

  /* 顶部导航滚动效果 */
  var header = document.getElementById("siteHeader");
  function onScroll() {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 8);
    var top = document.getElementById("toTop");
    if (top) top.classList.toggle("show", window.scrollY > 480);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* 移动端导航 */
  var navToggle = document.getElementById("navToggle");
  var nav = document.getElementById("mainNav");
  if (navToggle) {
    navToggle.addEventListener("click", function () {
      var open = document.body.classList.toggle("nav-open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  /* 移动端二级菜单 */
  if (nav) {
    nav.querySelectorAll(".nav-item").forEach(function (item) {
      var link = item.querySelector(".nav-link");
      var dd = item.querySelector(".dropdown");
      if (!link || !dd) return;
      link.addEventListener("click", function (e) {
        if (window.innerWidth <= 1024) {
          e.preventDefault();
          item.classList.toggle("open");
        }
      });
    });
    nav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        if (!a.classList.contains("nav-link") || !a.parentElement.querySelector(".dropdown")) {
          document.body.classList.remove("nav-open");
        }
      });
    });
  }

  /* 滚动显现 */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach(function (el) {
      io.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("in");
    });
  }

  /* 数字滚动 */
  var counters = document.querySelectorAll("[data-count]");
  var reduceMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function setFinal(el) {
    var target = el.getAttribute("data-count");
    var decimals = (target.split(".")[1] || "").length;
    el.textContent = parseFloat(target).toFixed(decimals);
  }
  function animateCounter(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var decimals = (el.getAttribute("data-count").split(".")[1] || "").length;
    var duration = 1400;
    var start = null;
    function step(ts) {
      if (!start) start = ts;
      var progress = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = (target * eased).toFixed(decimals);
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if (reduceMotion) {
    counters.forEach(setFinal);
  } else if ("IntersectionObserver" in window && counters.length) {
    var co = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            co.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.6 }
    );
    counters.forEach(function (el) {
      co.observe(el);
    });
  }

  /* 通用 Tab 切换 */
  document.querySelectorAll("[data-tabs]").forEach(function (group) {
    var buttons = group.querySelectorAll("[data-tab]");
    var scope = group.getAttribute("data-tabs");
    var panels = document.querySelectorAll('[data-panel="' + scope + '"]');
    function activate(name) {
      buttons.forEach(function (b) {
        b.classList.toggle("active", b.getAttribute("data-tab") === name);
      });
      panels.forEach(function (p) {
        p.classList.toggle("active", p.getAttribute("data-tab-panel") === name);
      });
    }
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        activate(btn.getAttribute("data-tab"));
      });
    });
    /* 支持通过 #enterprise 直接打开对应面板 */
    var hash = window.location.hash.replace("#", "");
    if (hash) {
      var matched = false;
      buttons.forEach(function (b) {
        if (b.getAttribute("data-tab") === hash) matched = true;
      });
      if (matched) activate(hash);
    }
  });

  /* 案例筛选 */
  var filterBtns = document.querySelectorAll(".filter-btn");
  var caseCards = document.querySelectorAll(".case-card[data-category]");
  if (filterBtns.length && caseCards.length) {
    filterBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        filterBtns.forEach(function (b) {
          b.classList.remove("active");
        });
        btn.classList.add("active");
        var key = btn.getAttribute("data-filter");
        caseCards.forEach(function (card) {
          var show = key === "all" || card.getAttribute("data-category") === key;
          card.classList.toggle("is-hidden", !show);
        });
      });
    });
  }

  /* 返回顶部 */
  var toTop = document.getElementById("toTop");
  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* 轻提示 */
  var toast = document.getElementById("toast");
  var toastTimer;
  window.showToast = function (msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove("show");
    }, 2600);
  };

  /* 表单提交（静态站点演示） */
  document.querySelectorAll("form[data-demo-form]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = form.querySelector('[name="name"]');
      if (name && !name.value.trim()) {
        window.showToast("请填写您的姓名");
        name.focus();
        return;
      }
      window.showToast("提交成功，我们将尽快与您联系");
      form.reset();
    });
  });

  /* 产品页锚点高亮 */
  var anchorLinks = document.querySelectorAll(".anchor-link[data-section]");
  if (anchorLinks.length && "IntersectionObserver" in window) {
    var sections = [];
    anchorLinks.forEach(function (link) {
      var sec = document.getElementById(link.getAttribute("data-section"));
      if (sec) sections.push(sec);
    });
    var so = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          anchorLinks.forEach(function (l) {
            l.classList.toggle("active", l.getAttribute("data-section") === entry.target.id);
          });
        });
      },
      { rootMargin: "-140px 0px -60% 0px" }
    );
    sections.forEach(function (sec) {
      so.observe(sec);
    });
  }
})();
