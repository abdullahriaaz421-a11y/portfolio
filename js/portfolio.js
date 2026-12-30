/* ============================================================
   PORTFOLIO MOTION LAYER — vanilla JS, no dependencies
   Preloader, nav, scroll reveal, counters, skill rings,
   typing, tilt, magnetic buttons, cursor glow, back-to-top
   ============================================================ */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var isTouch = window.matchMedia("(hover: none), (pointer: coarse)").matches;

  /* ---------- Preloader ---------- */
  function initPreloader() {
    var pre = document.querySelector(".preloader");
    if (!pre) return;
    var done = function () {
      pre.classList.add("done");
      pre.addEventListener("transitionend", function () {
        if (pre.parentNode) pre.parentNode.removeChild(pre);
      });
      setTimeout(function () {
        if (pre.parentNode) pre.parentNode.removeChild(pre);
      }, 900); // safety: never block if transition events don't fire
    };
    var hardTimeout = setTimeout(done, 4000); // never spin forever
    window.addEventListener("load", function () {
      clearTimeout(hardTimeout);
      done();
    });
    // If load already fired (cached), finish immediately
    if (document.readyState === "complete") {
      clearTimeout(hardTimeout);
      setTimeout(done, 350);
    }
  }

  /* ---------- Page entrance veil ---------- */
  function initPageEnter() {
    if (reduceMotion) return;
    document.body.classList.add("is-entering");
    setTimeout(function () {
      document.body.classList.remove("is-entering");
    }, 900);
  }

  /* ---------- Nav: blur on scroll + back-to-top ---------- */
  function initNav() {
    var nav = document.querySelector(".site-nav");
    var top = document.querySelector(".to-top");
    var onScroll = function () {
      if (!nav) return;
      nav.classList.toggle("scrolled", window.scrollY > 40);
      if (top) top.classList.toggle("visible", window.scrollY > 600);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    if (top) {
      top.addEventListener("click", function () {
        window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
      });
    }

    var burger = document.querySelector(".burger");
    var links = document.querySelector(".nav-links");
    if (burger && links) {
      burger.addEventListener("click", function () {
        var open = links.classList.toggle("open");
        burger.setAttribute("aria-expanded", open ? "true" : "false");
        document.body.style.overflow = open ? "hidden" : "";
      });
      links.querySelectorAll("a").forEach(function (a) {
        a.addEventListener("click", function () {
          links.classList.remove("open");
          burger.setAttribute("aria-expanded", "false");
          document.body.style.overflow = "";
        });
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && links.classList.contains("open")) {
          links.classList.remove("open");
          burger.setAttribute("aria-expanded", "false");
          document.body.style.overflow = "";
          burger.focus();
        }
      });
    }
  }

  /* ---------- Scroll reveal ---------- */
  function initReveal() {
    var els = document.querySelectorAll(".reveal");
    if (!els.length) return;
    if (reduceMotion || !("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Counters ---------- */
  function initCounters() {
    var els = document.querySelectorAll("[data-count]");
    if (!els.length) return;
    var run = function (el) {
      var target = parseInt(el.getAttribute("data-count"), 10) || 0;
      var suffix = el.getAttribute("data-suffix") || "";
      if (reduceMotion) { el.textContent = target + suffix; return; }
      var dur = 1400;
      var start = null;
      var step = function (ts) {
        if (!start) start = ts;
        var p = Math.min((ts - start) / dur, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased) + suffix;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    if (!("IntersectionObserver" in window)) {
      els.forEach(run);
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          run(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Skill rings (SVG) ---------- */
  function initRings() {
    var rings = document.querySelectorAll(".skill-ring[data-value]");
    if (!rings.length) return;
    var draw = function (ring) {
      var value = parseInt(ring.getAttribute("data-value"), 10);
      var bar = ring.querySelector(".skill-ring-fill");
      var label = ring.querySelector(".skill-ring-num");
      var C = 2 * Math.PI * 42;
      var fillPct = reduceMotion ? value : 0;
      bar.style.strokeDasharray = C;
      bar.style.strokeDashoffset = C * (1 - fillPct / 100);
      if (!reduceMotion) {
        setTimeout(function () {
          bar.style.strokeDashoffset = C * (1 - value / 100);
        }, 150);
      }
      if (label) {
        if (reduceMotion) { label.textContent = value + "%"; return; }
        var start = null;
        var step = function (ts) {
          if (!start) start = ts;
          var p = Math.min((ts - start) / 1400, 1);
          label.textContent = Math.round(value * (1 - Math.pow(1 - p, 3))) + "%";
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }
    };
    if (!("IntersectionObserver" in window)) {
      rings.forEach(draw);
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          draw(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    rings.forEach(function (r) { io.observe(r); });
  }

  /* ---------- Typing effect ---------- */
  function initTyping() {
    var el = document.querySelector("[data-typed]");
    if (!el) return;
    var words = (el.getAttribute("data-typed") || "").split("|").map(function (s) { return s.trim(); }).filter(Boolean);
    if (!words.length) return;
    if (reduceMotion) { el.textContent = words[0]; return; }

    var cursor = document.createElement("span");
    cursor.className = "type-cursor";
    cursor.setAttribute("aria-hidden", "true");
    el.setAttribute("aria-label", words.join(", "));
    el.textContent = "";
    el.appendChild(document.createComment(""));
    el.appendChild(cursor);

    var w = 0, pos = 0, deleting = false;
    var textNode = document.createTextNode("");
    el.insertBefore(textNode, cursor);

    function tick() {
      var word = words[w];
      if (!deleting) {
        pos++;
        textNode.textContent = word.slice(0, pos);
        if (pos === word.length) {
          deleting = true;
          setTimeout(tick, 1700);
          return;
        }
        setTimeout(tick, 70 + Math.random() * 50);
      } else {
        pos--;
        textNode.textContent = word.slice(0, pos);
        if (pos === 0) {
          deleting = false;
          w = (w + 1) % words.length;
          setTimeout(tick, 350);
          return;
        }
        setTimeout(tick, 34);
      }
    }
    setTimeout(tick, 500);
  }

  /* ---------- Card tilt (fine pointers only) ---------- */
  function initTilt() {
    if (isTouch || reduceMotion) return;
    document.querySelectorAll(".tilt").forEach(function (card) {
      var raf = null;
      card.addEventListener("pointermove", function (e) {
        var rect = card.getBoundingClientRect();
        var x = (e.clientX - rect.left) / rect.width - 0.5;
        var y = (e.clientY - rect.top) / rect.height - 0.5;
        if (raf) return;
        raf = requestAnimationFrame(function () {
          raf = null;
          card.style.transform = "perspective(900px) rotateX(" + (-y * 6) + "deg) rotateY(" + (x * 8) + "deg) translateY(-4px)";
        });
      });
      card.addEventListener("pointerleave", function () {
        if (raf) { cancelAnimationFrame(raf); raf = null; }
        card.style.transform = "";
      });
    });
  }

  /* ---------- Magnetic buttons (fine pointers only) ---------- */
  function initMagnetic() {
    if (isTouch || reduceMotion) return;
    document.querySelectorAll("[data-magnetic]").forEach(function (btn) {
      var raf = null;
      btn.addEventListener("pointermove", function (e) {
        var rect = btn.getBoundingClientRect();
        var x = e.clientX - rect.left - rect.width / 2;
        var y = e.clientY - rect.top - rect.height / 2;
        if (raf) return;
        raf = requestAnimationFrame(function () {
          raf = null;
          btn.style.transform = "translate(" + x * 0.18 + "px, " + y * 0.18 + "px)";
        });
      });
      btn.addEventListener("pointerleave", function () {
        if (raf) { cancelAnimationFrame(raf); raf = null; }
        btn.style.transform = "";
      });
    });
  }

  /* ---------- Cursor glow ---------- */
  function initCursorGlow() {
    if (isTouch || reduceMotion) return;
    var glow = document.querySelector(".cursor-glow");
    if (!glow) {
      glow = document.createElement("div");
      glow.className = "cursor-glow";
      document.body.appendChild(glow);
    }
    var raf = null, x = -9999, y = -9999, visible = false;
    window.addEventListener("pointermove", function (e) {
      x = e.clientX; y = e.clientY;
      if (!visible) { glow.style.left = x + "px"; glow.style.top = y + "px"; visible = true; }
      if (!raf) {
        raf = requestAnimationFrame(function () {
          raf = null;
          glow.style.left = x + "px";
          glow.style.top = y + "px";
        });
      }
    }, { passive: true });
  }

  /* ---------- Contact form: mailto with honest feedback ---------- */
  function initContactForm() {
    var form = document.querySelector(".contactform");
    if (!form) return;
    var msg = form.querySelector(".form-output");
    var btn = form.querySelector('button[type="submit"]');
    var name = form.querySelector('[name="name"]');
    var email = form.querySelector('[name="email"]');
    var subject = form.querySelector('[name="subject"]');
    var message = form.querySelector('[name="message"]');

    form.addEventListener("submit", function (e) {
      e.preventDefault();

      // Validate
      var fields = [name, email, subject, message];
      var ok = true;

      fields.forEach(function (f) {
        f.classList.remove("invalid");
        var err = f.parentElement.querySelector(".field-error");
        if (err) err.textContent = "";
      });

      if (!name.value.trim()) { fail(name, "Please tell me your name."); ok = false; }
      if (!email.value.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
        fail(email, "A valid email address is required."); ok = false;
      }
      if (!subject.value.trim()) { fail(subject, "A short subject helps me route it."); ok = false; }
      if (message.value.trim().length < 10) { fail(message, "Please write a message (at least 10 characters)."); ok = false; }

      if (!ok) {
        if (msg) msg.textContent = "";
        form.querySelector(".invalid") && form.querySelector(".invalid").focus();
        return;
      }

      // Build the mailto (static site — opens the visitor's email client;
      // we do not pretend a server delivery happened).
      var body = "Name: " + name.value +
        "\nEmail: " + email.value +
        "\n\n" + message.value;
      var href = "mailto:abdullahriaaz421@gmail.com?subject=" +
        encodeURIComponent(subject.value || "Portfolio inquiry") +
        "&body=" + encodeURIComponent(body);

      if (btn) {
        btn.setAttribute("data-loading", "true");
        setTimeout(function () {
          window.location.href = href;
          btn.removeAttribute("data-loading");
          if (msg) msg.textContent = "Your email client should be opening now. If it didn't, write directly to abdullahriaaz421@gmail.com — I'll get back to you.";
          form.reset();
        }, 500);
      } else {
        window.location.href = href;
      }
    });

    function fail(field, text) {
      field.classList.add("invalid");
      var err = field.parentElement.querySelector(".field-error");
      if (err) err.textContent = text;
      else if (msg) msg.textContent = text;
    }

    // Live validation reset
    [name, email, subject, message].forEach(function (f) {
      f.addEventListener("input", function () {
        f.classList.remove("invalid");
        var err = f.parentElement.querySelector(".field-error");
        if (err) err.textContent = "";
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initPreloader();
    initPageEnter();
    initNav();
    initReveal();
    initCounters();
    initRings();
    initTyping();
    initTilt();
    initMagnetic();
    initCursorGlow();
    initContactForm();
  });
})();
