// Razvan — portfolio interactions.
// Plain JavaScript, no dependencies: typing effect, scroll reveal,
// mobile nav and the footer year. Respects prefers-reduced-motion.
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Typing effect in the hero ---------- */
  var roles = [
    "Aspiring L1 IT support specialist",
    "Python & Go tool builder",
    "Network troubleshooter",
    "Bacalaureat candidate, summer 2027",
    "Viitor coleg de echipă" // Romanian: "future teammate"
  ];

  var typedEl = document.getElementById("typed");
  if (typedEl) {
    if (reduceMotion) {
      typedEl.textContent = roles[0];
    } else {
      var roleIndex = 0;
      var charIndex = 0;
      var deleting = false;

      var tick = function () {
        var word = roles[roleIndex];
        charIndex += deleting ? -1 : 1;
        typedEl.textContent = word.slice(0, charIndex);

        var delay = deleting ? 32 : 68;
        if (!deleting && charIndex === word.length) {
          delay = 1900; // pause on the full phrase
          deleting = true;
        } else if (deleting && charIndex === 0) {
          deleting = false;
          roleIndex = (roleIndex + 1) % roles.length;
          delay = 380;
        }
        window.setTimeout(tick, delay);
      };
      tick();
    }
  }

  /* ---------- Fade-in on scroll ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("visible"); });
  } else {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

    revealEls.forEach(function (el, i) {
      // Slight stagger for elements revealed together.
      el.style.transitionDelay = (i % 4) * 70 + "ms";
      observer.observe(el);
    });
  }

  /* ---------- Mobile navigation ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var links = document.getElementById("nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    links.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        links.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---------- Footer year ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
  /* ---------- Christmas edition ---------- */
  var xmasToggle = document.getElementById("xmas-toggle");
  var snowCanvas = document.getElementById("snow");
  function inSeason(d) {
    return d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6);
  }
  var stored = null;
  try { stored = window.localStorage.getItem("xmas-theme"); } catch (e) {}
  var xmasOn = stored !== null ? stored === "on" : inSeason(new Date());
  var snowAnim = null;
  function startSnow() {
    if (!snowCanvas || reduceMotion || snowAnim) return;
    var ctx = snowCanvas.getContext("2d");
    var flakes = [];
    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      snowCanvas.width = window.innerWidth * dpr;
      snowCanvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize);
    var count = Math.min(90, Math.floor(window.innerWidth / 14));
    for (var i = 0; i < count; i++) {
      flakes.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        r: 1 + Math.random() * 2.4,
        speed: 0.35 + Math.random() * 0.9,
        drift: Math.random() * Math.PI * 2
      });
    }
    function frame() {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      flakes.forEach(function (f) {
        f.y += f.speed;
        f.drift += 0.008;
        f.x += Math.sin(f.drift) * 0.4;
        if (f.y > window.innerHeight + 4) { f.y = -4; f.x = Math.random() * window.innerWidth; }
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      });
      snowAnim = window.requestAnimationFrame(frame);
    }
    frame();
    document.addEventListener("visibilitychange", function () {
      if (document.hidden && snowAnim) {
        window.cancelAnimationFrame(snowAnim); snowAnim = null;
      } else if (!document.hidden && document.body.classList.contains("xmas") && !snowAnim) {
        frame();
      }
    });
  }
  function stopSnow() {
    if (snowAnim) { window.cancelAnimationFrame(snowAnim); snowAnim = null; }
  }
  function applyXmas() {
    document.body.classList.toggle("xmas", xmasOn);
    if (xmasToggle) {
      xmasToggle.setAttribute("aria-pressed", String(xmasOn));
      xmasToggle.textContent = "Christmas theme: " + (xmasOn ? "on" : "off");
    }
    if (xmasOn) startSnow(); else stopSnow();
  }
  if (xmasToggle) {
    xmasToggle.addEventListener("click", function () {
      xmasOn = !xmasOn;
      try { window.localStorage.setItem("xmas-theme", xmasOn ? "on" : "off"); } catch (e) {}
      applyXmas();
    });
  }
  applyXmas();

})();
