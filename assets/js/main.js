/* Site behaviour: nav, reveal, skills explorer, timeline, projects, hero network canvas. */
(function () {
  "use strict";

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Header, mobile nav, back-to-top ---------- */
  var header = $(".site-header");
  var toggle = $(".nav-toggle");
  var links = $("#nav-links");
  var toTop = $("#to-top");

  function closeNav() {
    if (!toggle) return;
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
    links.classList.remove("is-open");
  }
  if (toggle) {
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      toggle.setAttribute("aria-label", open ? "Open menu" : "Close menu");
      links.classList.toggle("is-open", !open);
    });
    $$("a", links).forEach(function (a) { a.addEventListener("click", closeNav); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeNav(); });
  }

  function onScroll() {
    var y = window.scrollY || 0;
    header.classList.toggle("is-scrolled", y > 10);
    toTop.classList.toggle("is-visible", y > 700);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  toTop.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  });

  /* ---------- Active nav link ---------- */
  var navMap = {};
  $$("a", links).forEach(function (a) { navMap[a.getAttribute("href").slice(1)] = a; });
  if ("IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && navMap[en.target.id]) {
          Object.keys(navMap).forEach(function (k) { navMap[k].classList.remove("is-active"); });
          navMap[en.target.id].classList.add("is-active");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(navMap).forEach(function (id) { var s = document.getElementById(id); if (s) spy.observe(s); });
  }

  /* ---------- Scroll reveal ---------- */
  function revealAll() { $$(".reveal").forEach(function (el) { el.classList.add("is-in"); }); }
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-in"); obs.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    $$(".reveal").forEach(function (el) { io.observe(el); });
  } else {
    revealAll();
  }

  /* ---------- Skills explorer ---------- */
  var tabs = $$(".tab[data-filter]");
  var groups = $$(".skill-group");
  var search = $("#skill-search");
  var noRes = $("#no-results");
  var activeFilter = "all";

  function applySkills() {
    var q = (search.value || "").trim().toLowerCase();
    var visible = 0;
    groups.forEach(function (g) {
      var catOk = activeFilter === "all" || g.getAttribute("data-cat") === activeFilter;
      var chips = $$(".chip", g);
      var any = false;
      chips.forEach(function (c) {
        var hit = !q || c.textContent.toLowerCase().indexOf(q) !== -1;
        c.hidden = !hit;
        c.classList.toggle("hit", !!q && hit);
        if (hit) any = true;
      });
      var show = catOk && any;
      g.hidden = !show;
      if (show) { visible++; g.classList.add("is-in"); }
    });
    noRes.classList.toggle("is-visible", visible === 0);
  }
  tabs.forEach(function (t) {
    t.addEventListener("click", function () {
      activeFilter = t.getAttribute("data-filter");
      tabs.forEach(function (x) { x.setAttribute("aria-pressed", String(x === t)); });
      applySkills();
    });
  });
  search.addEventListener("input", applySkills);

  /* ---------- Career timeline accordions ---------- */
  $$(".role-toggle").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var card = btn.closest(".role-card");
      var open = card.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", String(open));
    });
  });

  /* ---------- Projects ---------- */
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
  }
  // Wrap [bracketed placeholders] in an amber span.
  function ph(s) {
    return esc(s).replace(/\[([^\]]+)\]/g, '<span class="ph">[$1]</span>');
  }

  function projectHtml(p, i) {
    var num = String(i + 1).padStart(2, "0");
    var isT = p.status === "template";
    var badge = isT ? '<span class="pill warn">Template</span>' : '<span class="pill ok">From my experience</span>';
    var D = window.PortfolioDiagrams;
    var diagram = D ? D.render(p.diagram, p.title + " architecture diagram") : "";
    var cap = D ? D.caption(p.diagram) : "";
    var banner = isT
      ? '<div class="template-banner">Template: this is a structure to complete, not a claim of completed work.</div>'
      : '<div class="template-banner">Grounded in my resume. Amber [bracketed] text marks details still to be added.</div>';

    var methodItems = p.method.map(function (m) { return "<li>" + ph(m) + "</li>"; }).join("");
    var riskRows = p.risks.map(function (r) { return "<tr><td>" + ph(r[0]) + "</td><td>" + ph(r[1]) + "</td></tr>"; }).join("");
    var techChips = p.tech.map(function (t) { return '<li class="chip">' + ph(t) + "</li>"; }).join("");

    return (
      '<article class="project reveal" data-status="' + esc(p.status) + '" id="proj-' + esc(p.id) + '">' +
        '<button class="project-toggle" type="button" aria-expanded="false" aria-controls="pd-' + esc(p.id) + '">' +
          '<span class="project-no" aria-hidden="true">' + num + "</span>" +
          "<span>" +
            '<div class="project-title">' + esc(p.title) + "</div>" +
            '<div class="project-meta">' + badge + '<span class="ctx">' + esc(p.context) + "</span></div>" +
            '<p class="project-sum">' + ph(p.summary) + "</p>" +
          "</span>" +
          '<span class="role-caret"><svg class="ico" aria-hidden="true"><use href="#i-caret"/></svg></span>' +
        "</button>" +
        '<div class="project-body" id="pd-' + esc(p.id) + '"><div><div class="project-detail">' +
          banner +
          '<div class="diagram-wrap">' + diagram + "</div>" +
          '<p class="diagram-cap">' + esc(cap) + "</p>" +
          '<div class="case-grid">' +
            '<div class="case"><h4>Business challenge</h4><p>' + ph(p.challenge) + "</p></div>" +
            '<div class="case"><h4>Existing architecture</h4><p>' + ph(p.existing) + "</p></div>" +
            '<div class="case"><h4>Technical problem</h4><p>' + ph(p.problem) + "</p></div>" +
            '<div class="case"><h4>Architecture approach</h4><p>' + ph(p.approach) + "</p></div>" +
            '<div class="case wide"><h4>Solution implementation</h4><p>' + ph(p.implementation) + "</p></div>" +
            '<div class="case wide"><h4>Technologies used</h4><ul class="chips">' + techChips + "</ul></div>" +
            '<div class="case"><h4>Migration / implementation methodology</h4><ol>' + methodItems + "</ol></div>" +
            '<div class="case"><h4>Risks and mitigation</h4><table class="risk-table"><thead><tr><th>Risk</th><th>Mitigation</th></tr></thead><tbody>' + riskRows + "</tbody></table></div>" +
            '<div class="case wide"><h4>Outcome</h4><p>' + ph(p.outcome) + "</p></div>" +
          "</div>" +
        "</div></div></div>" +
      "</article>"
    );
  }

  var list = $("#projects-list");
  if (list && window.PROJECTS) {
    list.innerHTML = window.PROJECTS.map(projectHtml).join("");
    $$(".project.reveal", list).forEach(function (el, i) {
      if (!("IntersectionObserver" in window) || reduceMotion) el.classList.add("is-in");
      else io && io.observe(el);
    });
    list.addEventListener("click", function (e) {
      var btn = e.target.closest(".project-toggle");
      if (!btn) return;
      var card = btn.closest(".project");
      var open = card.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", String(open));
    });
    var first = $(".project", list);
    if (first) { first.classList.add("is-open"); $(".project-toggle", first).setAttribute("aria-expanded", "true"); }
  }

  $$(".tab[data-pfilter]").forEach(function (t) {
    t.addEventListener("click", function () {
      var f = t.getAttribute("data-pfilter");
      $$(".tab[data-pfilter]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === t)); });
      $$(".project", list).forEach(function (p) {
        p.hidden = !(f === "all" || p.getAttribute("data-status") === f);
      });
    });
  });

  /* ---------- Stat counters ---------- */
  $$("[data-count]").forEach(function (el) {
    var end = parseInt(el.getAttribute("data-count"), 10);
    if (reduceMotion || !("IntersectionObserver" in window)) return;
    var done = false;
    new IntersectionObserver(function (en, ob) {
      if (!en[0].isIntersecting || done) return;
      done = true; ob.disconnect();
      var t0 = performance.now(), dur = 1100;
      (function tick(t) {
        var p = Math.min(1, (t - t0) / dur);
        var v = Math.round(end * (1 - Math.pow(1 - p, 3)));
        el.textContent = end >= 1000 ? v.toLocaleString("en-US") : v;
        if (p < 1) requestAnimationFrame(tick);
      })(t0);
    }).observe(el);
  });

  /* ---------- Hero animated network background ---------- */
  var cv = $("#net-canvas");
  if (cv && cv.getContext && !reduceMotion) {
    var ctx = cv.getContext("2d");
    var nodes = [], W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2), raf = 0, running = true;

    function resize() {
      var r = cv.parentElement.getBoundingClientRect();
      W = r.width; H = r.height;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.max(24, Math.min(70, Math.floor(W * H / 22000)));
      nodes = [];
      for (var i = 0; i < n; i++) {
        nodes.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - 0.5) * 0.28, vy: (Math.random() - 0.5) * 0.28, r: 1.4 + Math.random() * 1.6 });
      }
    }
    function frame() {
      if (!running) return;
      ctx.clearRect(0, 0, W, H);
      var maxD = 150;
      for (var i = 0; i < nodes.length; i++) {
        var a = nodes[i];
        a.x += a.vx; a.y += a.vy;
        if (a.x < 0 || a.x > W) a.vx *= -1;
        if (a.y < 0 || a.y > H) a.vy *= -1;
        for (var j = i + 1; j < nodes.length; j++) {
          var b = nodes[j], dx = a.x - b.x, dy = a.y - b.y, d = Math.sqrt(dx * dx + dy * dy);
          if (d < maxD) {
            ctx.strokeStyle = "rgba(79,140,255," + (0.22 * (1 - d / maxD)).toFixed(3) + ")";
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
        ctx.fillStyle = "rgba(34,211,238,0.75)";
        ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, 6.2832); ctx.fill();
      }
      raf = requestAnimationFrame(frame);
    }
    resize();
    frame();
    var rt;
    window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(resize, 150); });
    document.addEventListener("visibilitychange", function () {
      running = !document.hidden;
      if (running) frame(); else cancelAnimationFrame(raf);
    });
  }

  /* ---------- Year safety: nothing dynamic in the footer (fixed © 2026 per brief) ---------- */
})();
