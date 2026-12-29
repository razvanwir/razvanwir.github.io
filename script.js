// Razvan — portfolio interactions.
// Plain JavaScript, no dependencies: typing effect, scroll reveal,
// mobile nav and the footer year. Respects prefers-reduced-motion.
(function () {
  "use strict";

  /* Refresh starts at the top (the inline head script already set
     manual scroll-restoration before first paint; repeat it here
     and re-pin on load/pageshow in case restoration raced us).
     A #section link is left alone. */
  if ("scrollRestoration" in window.history) {
    window.history.scrollRestoration = "manual";
  }
  var userScrolled = false;
  ["wheel", "touchmove"].forEach(function (type) {
    window.addEventListener(type, function () { userScrolled = true; },
      { passive: true, once: true });
  });
  function pinToTop() {
    if (!window.location.hash) {
      // Do not yank the page back up if the reader already
      // started scrolling before the load event fired.
      if (!userScrolled) {
        window.scrollTo({ left: 0, top: 0, behavior: "instant" });
      }
    } else {
      /* Direct #section link: land on that section (manual scroll
         restoration otherwise left the page at the top). */
      var target = document.getElementById(window.location.hash.slice(1));
      if (target) target.scrollIntoView({ behavior: "instant", block: "start" });
    }
  }
  pinToTop();
  window.addEventListener("load", pinToTop);
  window.addEventListener("pageshow", pinToTop);

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Brand prompt: glitch-decode ----------
     razvan@lab:~/portfolio$ resolves out of scrambled glyphs,
     left to right, once on load at a medium pace. Every letter
     lives in a fixed 1ch cell (.brand-ch), so nothing shifts while
     it scrambles. Reduced motion / no-JS: plain text, untouched. */
  (function brandGlitch() {
    var brand = document.querySelector(".brand");
    if (!brand || reduceMotion) return;
    var glyphs = "!<>-_\\/[]{}=+*^?#01@$%&";
    var chars = [];
    (function wrap(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 3) {
          var frag = document.createDocumentFragment();
          child.textContent.split("").forEach(function (ch) {
            var span = document.createElement("span");
            span.className = "brand-ch";
            span.setAttribute("aria-hidden", "true");
            span.textContent = ch;
            frag.appendChild(span);
            chars.push({ el: span, final: ch });
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === 1) {
          wrap(child);
        }
      });
    })(brand);
    var running = false;
    function decode() {
      if (running) return;
      running = true;
      var start = null;
      chars.forEach(function (c, i) {
        c.settleAt = i * 45 + 420 + Math.random() * 260;
        c.el.classList.add("glitching");
      });
      function frame(now) {
        if (start === null) start = now;
        var t = now - start, done = true;
        chars.forEach(function (c) {
          if (t >= c.settleAt) {
            if (c.el.textContent !== c.final) c.el.textContent = c.final;
            c.el.classList.remove("glitching");
          } else {
            done = false;
            c.el.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
          }
        });
        if (done) { running = false; return; }
        window.setTimeout(function () { window.requestAnimationFrame(frame); }, 50);
      }
      window.requestAnimationFrame(frame);
    }
    decode();
  })();

  /* ---------- Terminal session on replay ----------
     whoami -> neofetch -> ls projects/, then a tour:
     cd into each project, run it in its language (npm/python/dotnet/go),
     cd ~, cat greetings.txt (Happy New Year, EN + RO) as the closing
     message, then clear, like a real session. After clear the fresh prompt
     rests a few seconds, then the whole session replays in a loop.
     Click skips to the cleared prompt with rotating commands; click
     again resumes the replay. Static HTML holds the full session, so
     no-JS and prefers-reduced-motion see it all, with no loop. */
  var roles = [
    ["netsweep -t lab.example", "netsweep 1.4.1 py — ports, services, TLS\n22 ssh · 80 http · 443 https"],
    ["netdiag example.com --only dns,tls", "netdiag 0.2.1 py — which layer is down?\n[ok] dns · [ok] tls · verdict: reachable"],
    ["loglens app.log --grep error", "loglens 0.3.0 py — errors grouped, not buried\ntop: ConnectionTimeout x14"],
    ["lockoutsrc events.xml --quiet", "lockoutsrc 0.4.0 py — AD lockout source\nuser + machine, named"],
    ["upwatch --file targets.txt --watch 60s", "upwatch 0.3.0 go — uptime + TLS expiry\n[up] example.com 200 84ms"],
    ["syssnap --quiet", "syssnap 0.3.0 c# — ticket snapshot\nsnapshot.md, paste-ready"],
    ["pidledger report timeline.jsonl", "pidledger 0.3.1 py — who spawned what"],
    ["bootdiff diff --quiet", "bootdiff 0.4.0 py — new autostart found"],
    ["gguffit model.gguf --reserve-gb 1", "gguffit 0.4.0 py — VRAM + KV cache fit"],
    ["gwflip report --quiet", "gwflip 0.4.0 go — gateway flips logged"],
    ["./playtest geoquiz --report-bugs", "geoquiz 1.6.0 web-only — reproduce, steps,\nexpected vs actual, retest the fix"]
  ];

  var typedEl = document.getElementById("typed");
  var rotOutEl = document.getElementById("rot-out");
  var termBody = document.getElementById("term-body");
  var terminal = document.getElementById("terminal");

  var rotatingTimer = null;
  function stopRotating() {
    if (rotatingTimer !== null) {
      window.clearTimeout(rotatingTimer);
      rotatingTimer = null;
    }
  }
  function startRotating() {
    if (!typedEl) return;
    stopRotating();
    if (reduceMotion) { typedEl.textContent = roles[0][0]; return; }
    // Type a command, "run" it (output line appears), rest, then the
    // next command replaces it — never a command vanishing outputless.
    var roleIndex = 0, charIndex = 0, phase = "typing";
    if (rotOutEl) rotOutEl.textContent = "";
    var tick = function () {
      var cmd = roles[roleIndex][0];
      var delay;
      if (phase === "typing") {
        charIndex += 1;
        typedEl.textContent = cmd.slice(0, charIndex);
        var ch = cmd[charIndex - 1];
        delay = 34 + Math.random() * 70 + (ch === " " ? 90 : 0) +
                (Math.random() < 0.06 ? 260 : 0); // occasional think-pause
        if (charIndex === cmd.length) { phase = "run"; delay = 420 + Math.random() * 380; }
      } else if (phase === "run") {
        if (rotOutEl) rotOutEl.textContent = roles[roleIndex][1];
        phase = "rest"; delay = 2600;
      } else {
        roleIndex = (roleIndex + 1) % roles.length;
        charIndex = 0; phase = "typing";
        typedEl.textContent = "";
        if (rotOutEl) rotOutEl.textContent = "";
        delay = 420;
      }
      rotatingTimer = window.setTimeout(tick, delay);
    };
    tick();
  }

  if (!termBody || reduceMotion) {
    startRotating();
  } else {
    // Group each command with the output lines that follow it.
    var steps = [];
    var finalLine = termBody.querySelector(".term-final");
    Array.prototype.forEach.call(termBody.children, function (el) {
      if (el.classList.contains("term-cmd")) {
        steps.push({ line: el, textEl: el.querySelector(".cmd-text"),
                     text: el.querySelector(".cmd-text").textContent, outs: [],
                     tour: el.hasAttribute("data-tour"),
                     clear: el.hasAttribute("data-clear"),
                     dwell: Number(el.getAttribute("data-dwell")) || 0 });
      } else if (el.classList.contains("term-out") && steps.length) {
        steps[steps.length - 1].outs.push(el);
      }
    });

    // Colour the prompt like bash does (user@host green, path blue)
    // and keep the window title in sync with the working directory.
    var termHead = terminal ? terminal.querySelector(".term-head") : null;
    termBody.querySelectorAll(".prompt").forEach(function (p) {
      var m = p.textContent.match(/^([^:]+):(.+)(\$)$/);
      if (m) p.innerHTML = '<span class="prompt-user">' + m[1] +
        '</span>:<span class="prompt-path">' + m[2] + '</span>$';
    });
    function setTitle(cwd) {
      var titleEl = termHead ? termHead.querySelector(".term-title") : null;
      if (titleEl) titleEl.textContent = "razvan@lab tty1 · " + cwd;
    }

    var started = false;   // replay loop has begun
    var stopped = false;   // click-skip: parked on the cleared prompt

    // Pause while the terminal is off-screen: typing into a box
    // nobody sees still costs layout/paint on every character and
    // made scrolling the rest of the page feel laggy, especially
    // on phones. The prompt is already rendered, so pausing never
    // leaves a blank terminal; it resumes where it left off.
    var termVisible = true;
    if (terminal && "IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        termVisible = entries[0].isIntersecting;
      }, { rootMargin: "80px" }).observe(terminal);
    }
    // Waits out a hidden tab / off-screen terminal; click-skip cuts short.
    // (Gating on the terminal being in view left it blank for whole
    // seconds at load whenever it sat below the fold.)
    function sleep(ms) {
      return new Promise(function (resolve) {
        var remaining = ms;
        var last = Date.now();
        (function check() {
          if (stopped) { resolve(); return; }
          var now = Date.now();
          if (!document.hidden && termVisible) remaining -= now - last;
          last = now;
          if (remaining <= 1) { resolve(); return; } // 1ms: float residue
          window.setTimeout(check, Math.min(remaining, 160));
        })();
      });
    }
    // Auto-scroll lives ONLY inside the terminal, never on the page:
    // remember the window position around every programmatic scroll
    // and put it back instantly if the browser moved it (scroll
    // anchoring / chaining used to drag the page down to the
    // terminal). And stick-to-bottom only while the reader is at
    // the bottom — scroll up inside the terminal to read a command
    // and new lines stop yanking the view away.
    var pinnedToBottom = true;
    var expectedScrollTop = null; // our own scrolls fire async events
    // The reader's own scrolling always wins: remember the last
    // wheel/touch/key scroll intent so the guard below never
    // fights a human who is actually moving the page.
    var lastUserScrollIntent = 0;
    ["wheel", "touchmove"].forEach(function (type) {
      window.addEventListener(type, function () {
        lastUserScrollIntent = Date.now();
      }, { passive: true });
    });
    window.addEventListener("keydown", function (event) {
      if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home",
           "End", " "].indexOf(event.key) !== -1) {
        lastUserScrollIntent = Date.now();
      }
    });
    function setTermScroll(top) {
      var pageX = window.scrollX, pageY = window.scrollY;
      termBody.scrollTop = top;
      expectedScrollTop = termBody.scrollTop; // clamped value
      // Restore synchronously, then again on the next frame:
      // scroll-anchoring adjustments land after layout, a frame
      // later, which is how the page kept ending up dragged down
      // to the terminal on replay despite the sync restore.
      var restore = function () {
        if (Date.now() - lastUserScrollIntent < 250) return;
        if (window.scrollX !== pageX || window.scrollY !== pageY) {
          window.scrollTo({ left: pageX, top: pageY, behavior: "instant" });
        }
      };
      restore();
      window.requestAnimationFrame(restore);
    }
    termBody.addEventListener("scroll", function () {
      if (expectedScrollTop !== null &&
          Math.abs(termBody.scrollTop - expectedScrollTop) <= 1) {
        expectedScrollTop = null;
        return;
      }
      expectedScrollTop = null;
      var distance = termBody.scrollHeight - termBody.scrollTop - termBody.clientHeight;
      pinnedToBottom = distance <= 48;
    }, { passive: true });
    function scrollBottom() {
      if (pinnedToBottom) setTermScroll(termBody.scrollHeight);
    }
    function show(el) { el.classList.remove("pending"); scrollBottom(); }

    function resetSession() {
      stopRotating();
      if (typedEl) typedEl.textContent = "";
      if (rotOutEl) rotOutEl.textContent = "";
      termBody.classList.remove("cleared");
      termBody.classList.add("booting");
      steps.forEach(function (step) {
        step.line.classList.add("pending");
        step.textEl.textContent = "";
        step.outs.forEach(function (out) {
          if (out.classList.contains("term-neofetch")) {
            // Container too: otherwise its flex box (padding/gap)
            // sits in the session before neofetch runs.
            out.classList.add("pending");
            out.querySelectorAll(".ascii-line, .neo-row").forEach(function (part) {
              part.classList.add("pending");
            });
          } else {
            out.classList.add("pending");
          }
        });
      });
      if (finalLine) finalLine.classList.add("pending");
      // The first prompt is on screen from the very first frame —
      // never an empty terminal while the session boots or replays.
      if (steps.length) steps[0].line.classList.remove("pending");
      pinnedToBottom = true;
      setTermScroll(0);
    }

    // Parked end state after a click-skip: cleared screen, fresh
    // prompt, rotating commands. Clicking again resumes the replay.
    function parkAtPrompt() {
      termBody.classList.remove("booting");
      termBody.classList.add("cleared");
      termBody.querySelectorAll(".pending").forEach(function (el) {
        el.classList.remove("pending");
      });
      termBody.querySelectorAll(".term-cursor").forEach(function (el) {
        el.remove();
      });
      steps.forEach(function (step) { step.textEl.textContent = step.text; });
      if (finalLine) finalLine.classList.remove("pending");
      pinnedToBottom = true;
      setTermScroll(0);
      startRotating();
    }

    if (terminal) {
      terminal.title = "Click: skip to prompt / replay";
      var toggleSession = function () {
        if (!stopped) {
          stopped = true; // current waits/typing abort, loop parks
          if (!started) parkAtPrompt();
        } else {
          stopped = false;
          if (started) runLoop();
          else { stopRotating(); resetSession(); }
          // Not started yet: the observer starts the loop when seen.
        }
      };
      terminal.addEventListener("click", toggleSession);
      // Same skip/replay from the keyboard (terminal is focusable).
      terminal.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          toggleSession();
        }
      });
    }

    async function typeCommand(step) {
      show(step.line);
      var pm = step.line.querySelector(".prompt-path");
      if (pm) setTitle(pm.textContent);
      var cursor = document.createElement("span");
      cursor.className = "term-cursor";
      step.line.appendChild(cursor);
      // Idle at the prompt a beat before hands hit the keys —
      // a real session never types the instant the prompt appears.
      await sleep(step.tour ? 180 + Math.random() * 320
                            : 420 + Math.random() * 620);
      for (var i = 1; i <= step.text.length && !stopped; i++) {
        step.textEl.textContent = step.text.slice(0, i);
        var ch = step.text[i - 1];
        // Bursts on familiar words, slower over spaces, slashes
        // and flags, with the odd longer think-pause.
        var base = step.tour ? 20 + Math.random() * 34
                             : 38 + Math.random() * 64;
        if (ch === " ") base += step.tour ? 45 : 85;
        if (ch === "/" || ch === "-") base += 28;
        if (Math.random() < 0.045) base += 240 + Math.random() * 220;
        await sleep(base);
      }
      step.textEl.textContent = step.text;
      cursor.remove();
      scrollBottom();
      await sleep(160 + Math.random() * 220); // beat before Enter
      // Execution time: cd/ls/whoami answer instantly, a scan or a
      // dotnet run takes a moment before the first output line.
      var execMs = 40;
      if (/^cd /.test(step.text)) execMs = 30;
      else if (/netsweep|dotnet|go run/.test(step.text)) execMs = 520 + Math.random() * 420;
      else if (/npm|python/.test(step.text)) execMs = 300 + Math.random() * 300;
      else if (/neofetch/.test(step.text)) execMs = 180;
      await sleep(execMs);
    }

    async function revealOut(out) {
      if (out.classList.contains("term-neofetch")) {
        out.classList.remove("pending"); // box appears with the command
        var lines = out.querySelectorAll(".ascii-line");
        var rows = out.querySelectorAll(".neo-row");
        var n = Math.max(lines.length, rows.length);
        for (var i = 0; i < n && !stopped; i++) {
          if (lines[i]) show(lines[i]);
          if (rows[i]) show(rows[i]);
          await sleep(34);
        }
        return;
      }
      show(out); // stdout flushes fast, line after line
      await sleep(26 + Math.random() * 30);
    }

    async function runSession() {
      resetSession();
      await sleep(60); // shell settling — prompt already visible
      for (var s = 0; s < steps.length && !stopped; s++) {
        var step = steps[s];
        await typeCommand(step);
        if (stopped) return;
        if (step.clear) {
          // Real clear: screen empties, fresh prompt at the top.
          await sleep(260);
          if (stopped) return;
          termBody.classList.add("cleared");
          if (finalLine) finalLine.classList.remove("pending");
          pinnedToBottom = true;
          setTermScroll(0);
          await sleep(220);
        }
        for (var o = 0; o < step.outs.length && !stopped; o++) {
          await revealOut(step.outs[o]);
        }
        // data-dwell: hold a step's output on screen (the closing
        // greeting) long enough to read before the next command.
        await sleep(step.dwell || (step.tour ? 90 : 200));
      }
    }

    var loopRunning = false;
    async function runLoop() {
      if (loopRunning) return; // a quick skip+resume reuses this loop
      loopRunning = true;
      while (!stopped) {
        await runSession();
        if (stopped) break;
        // Brief rest on the cleared prompt (visible, blinking cursor),
        // then replay from whoami — no long empty pause.
        await sleep(2600);
      }
      loopRunning = false;
      parkAtPrompt();
    }

    // Start immediately at load: waiting for the terminal to scroll
    // into view left it empty for seconds (or until the reader
    // scrolled). The prompt is already visible from resetSession().
    resetSession();
    started = true;
    runLoop();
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

    revealEls.forEach(function (el) { observer.observe(el); });
  }

/* ---------- Top nav scrollspy ----------
     Top navigation follows the section on screen. */
  (function scrollspy() {
    if (!("IntersectionObserver" in window)) return;
    var navByHash = {};
    document.querySelectorAll(".nav-links a[href^='#']").forEach(function (a) {
      navByHash[a.getAttribute("href").slice(1)] = a;
    });
    function activate(id) {
      Object.keys(navByHash).forEach(function (key) {
        navByHash[key].classList.toggle("on", key === id);
      });
    }
    var seen = {};
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { seen[e.target.id] = e.isIntersecting; });
      var order = ["top", "tracks", "projects", "qa-design", "contact"];
      for (var i = order.length - 1; i >= 0; i--) {
        if (seen[order[i]]) { activate(order[i]); return; }
      }
    }, { rootMargin: "-30% 0px -55% 0px" });
    ["top", "tracks", "projects", "qa-design", "contact"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) spy.observe(el);
    });
  })();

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

  /* ---------- Revelion: un singur countdown ----------
     One timer only, Europe/Bucharest, three states:
       countdown -> timp ramas pana la 1 ian 00:00 (trecerea in noul an)
       final     -> ultimele 10 secunde: numaratoarea mare 10, 9, 8 ... 1
       new-year  -> de la 00:00 interfata trece pe noul an (ex. 2027):
                    comanda, eticheta, anul mare si anul din footer.
     Bucharest is UTC+2 at New Year, so 1 Jan 00:00 EET is
     31 Dec 22:00 UTC; the instant is right from any visitor timezone.
     The new-year state holds through 1 Jan, then the countdown
     rolls over to the next year on its own. */
  (function revelion() {
    var section = document.getElementById("revelion");
    var timeEl = document.getElementById("revelion-countdown");
    if (!section || !timeEl) return;
    var cmdEl = document.getElementById("revelion-cmd");
    var labelEl = document.getElementById("revelion-label");
    var dateEl = document.getElementById("revelion-date");
    var footerYearEl = document.getElementById("year");
    var state = "";

    var bucharestFmt = null;
    try {
      bucharestFmt = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Europe/Bucharest",
        year: "numeric", month: "numeric", day: "numeric"
      });
    } catch (e) {}
    function bucharestParts(now) {
      try {
        var parts = bucharestFmt.formatToParts(new Date(now));
        var out = {};
        parts.forEach(function (part) { out[part.type] = Number(part.value); });
        return out;
      } catch (e) {
        var d = new Date(now + 2 * 3600 * 1000); // EET fallback
        return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() };
      }
    }
    function pad(n) { return (n < 10 ? "0" : "") + n; }
    function format(ms) {
      var s = Math.max(0, Math.floor(ms / 1000));
      var d = Math.floor(s / 86400);
      return d + "z " + pad(Math.floor(s % 86400 / 3600)) + ":" +
        pad(Math.floor(s % 3600 / 60)) + ":" + pad(s % 60);
    }
    function setState(next, year) {
      if (state === next + year) return;
      state = next + year;
      section.classList.toggle("final", next === "final");
      section.classList.toggle("new-year", next === "new-year");
      if (next === "new-year") {
        if (cmdEl) cmdEl.textContent = "./revelion --" + year;
        if (labelEl) labelEl.innerHTML =
          '<span class="amber">[' + year + ']</span> <span lang="ro">la mulți ani!</span>';
        if (dateEl) dateEl.textContent =
          "bine ai venit în " + year + " · Europe/Bucharest";
        timeEl.setAttribute("aria-label", "Anul nou " + year);
        if (footerYearEl) footerYearEl.textContent = String(year);
      } else if (next === "final") {
        if (labelEl) labelEl.innerHTML =
          '<span class="amber">[numărătoare]</span> <span lang="ro">trecem în ' + year + '</span>';
        if (dateEl) dateEl.textContent = "1 ian " + year + ", 00:00 · Europe/Bucharest";
        timeEl.setAttribute("aria-label", "Numărătoarea până la anul nou " + year);
      } else {
        if (cmdEl) cmdEl.textContent = "./revelion --countdown";
        if (labelEl) labelEl.innerHTML =
          '<span class="amber">[countdown]</span> <span lang="ro">până la trecerea în ' + year + '</span>';
        if (dateEl) dateEl.textContent = "1 ian " + year + ", 00:00 · Europe/Bucharest";
        timeEl.setAttribute("aria-label", "Timp rămas până la trecerea în " + year);
      }
    }
    var lastShown = "";
    function showTime(text) {
      if (text !== lastShown) { lastShown = text; timeEl.textContent = text; }
    }
    function tick() {
      var now = Date.now();
      var here = bucharestParts(now);
      var delay = 1000;
      if (here.month === 1 && here.day === 1) {
        setState("new-year", here.year);
        showTime(String(here.year));
        delay = 60000; // holds all day; check again in a minute
      } else {
        var year = here.year + 1;
        var target = Date.UTC(here.year, 11, 31, 22, 0, 0); // 1 Jan 00:00 EET
        var left = target - now;
        if (left <= 10000) {
          setState("final", year);
          showTime(String(Math.max(1, Math.ceil(left / 1000))));
          delay = 200; // final count: snappy 10..1
        } else {
          setState("countdown", year);
          showTime(format(left));
          // Wake just after the next whole second flips.
          delay = 1000 - (now % 1000) + 20;
          if (left - delay <= 10000) delay = Math.max(50, left - 10000);
        }
      }
      window.setTimeout(tick, delay);
    }
    tick();
  })();

  /* ---------- Footer year (Europe/Bucharest, ca countdown-ul) ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) {
    try {
      yearEl.textContent = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Europe/Bucharest", year: "numeric"
      }).format(new Date());
    } catch (e) {
      yearEl.textContent = String(new Date().getFullYear());
    }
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
    var dotCount = Math.max(18, Math.min(48, Math.floor(window.innerWidth / 26)));
    for (var i = 0; i < dotCount; i++) {
      var dot = document.createElement("i");
      dot.style.setProperty("--tw-dur", (2.8 + (i % 7) * 0.35).toFixed(2) + "s");
      dot.style.setProperty("--tw-delay", (-(i % 11) * 0.31).toFixed(2) + "s");
      lightsEl.appendChild(dot);
    }
  }
  var snowStarted = false;
  var snowFrame = null;
  function startSnow() {
    if (!snowCanvas || reduceMotion || snowAnim) return;
    if (snowStarted) { // listeners/flakes already wired; just resume
      snowAnim = window.requestAnimationFrame(snowFrame);
      return;
    }
    snowStarted = true;
    var ctx = snowCanvas.getContext("2d");
    var flakes = [];
    var viewW = window.innerWidth, viewH = window.innerHeight;
    function resize() {
      // DPR 1: soft 1px flakes gain nothing from retina rendering,
      // but a full-screen canvas at DPR 1.5-3 repaints 2-9x the
      // pixels every frame -- the main scroll-lag source on phones.
      viewW = window.innerWidth; viewH = window.innerHeight;
      snowCanvas.width = viewW;
      snowCanvas.height = viewH;
    }
    resize();
    var resizeTimer = null;
    window.addEventListener("resize", function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 150);
    });
    var count = Math.min(34, Math.max(16, Math.floor(viewW / 40)));
    for (var i = 0; i < count; i++) {
      var depth = Math.random(); // 0 = far (small, slow, dim), 1 = near
      flakes.push({
        x: Math.random() * viewW,
        y: Math.random() * viewH,
        r: 0.6 + depth * 0.9,
        speed: 0.18 + depth * 0.45,
        sway: 6 + Math.random() * 14,
        phase: Math.random() * Math.PI * 2,
        swaySpeed: 0.25 + Math.random() * 0.35,
        style: "rgba(255,255,255," + (0.15 + depth * 0.35).toFixed(2) + ")",
        t: Math.random() * 100
      });
    }
    var wind = 0.06;
    var lastFrame = 0;
    function frame(now) {
      snowAnim = window.requestAnimationFrame(frame);
      // ~30fps is plenty for drifting snow and halves the repaint
      // cost; movement scales with elapsed time so speed is unchanged.
      if (now && now - lastFrame < 32) return;
      var step = lastFrame ? Math.min(3, (now - lastFrame) / 16.7) : 1;
      lastFrame = now || 0;
      ctx.clearRect(0, 0, viewW, viewH);
      flakes.forEach(function (f) {
        f.t += 0.016 * step;
        f.y += f.speed * step;
        f.x += (wind + Math.cos(f.phase + f.t * f.swaySpeed) * 0.12) * step;
        if (f.y > viewH + 4) { f.y = -4; f.x = Math.random() * viewW; }
        if (f.x > viewW + 4) f.x = -4;
        ctx.fillStyle = f.style;
        ctx.beginPath();
        ctx.arc(f.x + Math.sin(f.phase + f.t * f.swaySpeed) * f.sway * 0.15, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      });
    }
    snowFrame = frame;
    snowAnim = window.requestAnimationFrame(frame);
    document.addEventListener("visibilitychange", function () {
      if (document.hidden && snowAnim) {
        window.cancelAnimationFrame(snowAnim); snowAnim = null;
      } else if (!document.hidden && document.body.classList.contains("xmas") && !snowAnim) {
        lastFrame = 0;
        snowAnim = window.requestAnimationFrame(frame);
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
