// Razvan — portfolio interactions.
// Plain JavaScript, no dependencies: typing effect, scroll reveal,
// mobile nav and the footer year. Respects prefers-reduced-motion.
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Typing effect in the hero ---------- */
  var roles = [
    "netsweep -t 192.168.1.0/24",
    "netdiag example.com --ports 80,443",
    "loglens /var/log/syslog --level error",
    "upwatch --file targets.txt --watch 60s",
    "./hire-me --remote --l1"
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
  /* Original lights: plain coloured dots (CSS colours/glow/twinkle),
     generated once; only the stagger timing is set here. */
  var lightsEl = document.querySelector(".xmas-lights");
  function buildLights() {
    if (!lightsEl || lightsEl.children.length) return;
    for (var i = 0; i < 48; i++) {
      var dot = document.createElement("i");
      dot.style.setProperty("--tw-dur", (2.8 + (i % 7) * 0.35).toFixed(2) + "s");
      dot.style.setProperty("--tw-delay", (-(i % 11) * 0.31).toFixed(2) + "s");
      lightsEl.appendChild(dot);
    }
  }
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
    var count = Math.min(42, Math.max(18, Math.floor(window.innerWidth / 34)));
    for (var i = 0; i < count; i++) {
      var depth = Math.random(); // 0 = far (small, slow, dim), 1 = near
      flakes.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        r: 0.6 + depth * 0.9,
        speed: 0.18 + depth * 0.45,
        sway: 6 + Math.random() * 14,
        phase: Math.random() * Math.PI * 2,
        swaySpeed: 0.25 + Math.random() * 0.35,
        alpha: 0.15 + depth * 0.35,
        t: Math.random() * 100
      });
    }
    var wind = 0.06;
    function frame() {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      flakes.forEach(function (f) {
        f.t += 0.016;
        f.y += f.speed;
        f.x += wind + Math.cos(f.phase + f.t * f.swaySpeed) * 0.12;
        if (f.y > window.innerHeight + 4) { f.y = -4; f.x = Math.random() * window.innerWidth; }
        if (f.x > window.innerWidth + 4) f.x = -4;
        ctx.fillStyle = "rgba(255,255,255," + f.alpha.toFixed(2) + ")";
        ctx.beginPath();
        ctx.arc(f.x + Math.sin(f.phase + f.t * f.swaySpeed) * f.sway * 0.15, f.y, f.r, 0, Math.PI * 2);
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
      xmasToggle.textContent = "[christmas: " + (xmasOn ? "on" : "off") + "]";
    }
    if (xmasOn) { buildLights(); startSnow(); } else stopSnow();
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
