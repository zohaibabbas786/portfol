(function(){
  "use strict";

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- footer year ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- dark / light theme toggle ---------- */
  var root = document.documentElement;
  var themeToggle = document.getElementById("themeToggle");
  var THEME_KEY = "za-portfolio-theme";

  function applyTheme(theme){
    root.setAttribute("data-theme", theme);
    if (themeToggle) themeToggle.setAttribute("aria-pressed", theme === "light" ? "true" : "false");
  }

  var savedTheme = null;
  try { savedTheme = localStorage.getItem(THEME_KEY); } catch (err) { savedTheme = null; }

  if (savedTheme === "light" || savedTheme === "dark"){
    applyTheme(savedTheme);
  } else {
    var prefersLight = window.matchMedia("(prefers-color-scheme: light)").matches;
    applyTheme(prefersLight ? "light" : "dark");
  }

  if (themeToggle){
    themeToggle.addEventListener("click", function(){
      var current = root.getAttribute("data-theme") === "light" ? "light" : "dark";
      var next = current === "light" ? "dark" : "light";
      applyTheme(next);
      try { localStorage.setItem(THEME_KEY, next); } catch (err) { /* storage unavailable */ }
    });
  }

  /* ---------- smooth scroll with fixed-nav offset ---------- */
  var navHeight = 72;
  document.querySelectorAll('a[href^="#"]').forEach(function(link){
    link.addEventListener("click", function(e){
      var id = link.getAttribute("href");
      if (!id || id === "#") return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      var top = target.getBoundingClientRect().top + window.pageYOffset - navHeight + 1;
      window.scrollTo({ top: top, behavior: reducedMotion ? "auto" : "smooth" });
      history.pushState(null, "", id);
    });
  });

  /* ---------- nav scrolled state + mobile toggle ---------- */
  var nav = document.getElementById("nav");
  var navToggle = document.getElementById("navToggle");
  var navLinks = document.getElementById("navLinks");

  function onScroll(){
    if (window.scrollY > 12) nav.classList.add("scrolled");
    else nav.classList.remove("scrolled");
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (navToggle && navLinks){
    navToggle.addEventListener("click", function(){
      var open = navLinks.classList.toggle("open");
      navToggle.classList.toggle("open", open);
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    navLinks.querySelectorAll("a").forEach(function(link){
      link.addEventListener("click", function(){
        navLinks.classList.remove("open");
        navToggle.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------- active link highlight ---------- */
  var sections = document.querySelectorAll("main .section, .hero");
  var navAnchors = document.querySelectorAll(".nav-link");
  if ("IntersectionObserver" in window && sections.length && navAnchors.length){
    var navObserver = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if (!entry.isIntersecting) return;
        var id = entry.target.getAttribute("id");
        navAnchors.forEach(function(a){
          a.style.color = "";
          if (a.getAttribute("href") === "#" + id) a.style.color = "var(--cyan)";
        });
      });
    }, { rootMargin: "-45% 0px -45% 0px" });
    sections.forEach(function(s){ if (s.id) navObserver.observe(s); });
  }

  /* ---------- typed hero line ---------- */
  var typeEl = document.getElementById("typeLine");
  var phrases = [
    "Front-End Developer",
    "Computer Science Undergraduate",
    "C++ Programmer",
    "Building Management Systems"
  ];

  function typeLoop(){
    if (reducedMotion){ typeEl.textContent = phrases[0]; return; }
    var pIndex = 0, cIndex = 0, deleting = false;

    function tick(){
      var current = phrases[pIndex];
      if (!deleting){
        cIndex++;
        typeEl.textContent = current.slice(0, cIndex);
        if (cIndex === current.length){
          deleting = true;
          setTimeout(tick, 1400);
          return;
        }
        setTimeout(tick, 55);
      } else {
        cIndex--;
        typeEl.textContent = current.slice(0, cIndex);
        if (cIndex === 0){
          deleting = false;
          pIndex = (pIndex + 1) % phrases.length;
          setTimeout(tick, 300);
          return;
        }
        setTimeout(tick, 28);
      }
    }
    tick();
  }
  if (typeEl) typeLoop();

  /* ---------- scroll reveal ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length){
    var revealObserver = new IntersectionObserver(function(entries, obs){
      entries.forEach(function(entry){
        if (entry.isIntersecting){
          entry.target.classList.add("in");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -60px 0px" });
    revealEls.forEach(function(el){ revealObserver.observe(el); });
  } else {
    revealEls.forEach(function(el){ el.classList.add("in"); });
  }

  /* ---------- skill bar fill on view ---------- */
  var bars = document.querySelectorAll(".bar");
  if ("IntersectionObserver" in window && bars.length){
    var barObserver = new IntersectionObserver(function(entries, obs){
      entries.forEach(function(entry){
        if (entry.isIntersecting){
          entry.target.classList.add("filled");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    bars.forEach(function(b){ barObserver.observe(b); });
  } else {
    bars.forEach(function(b){ b.classList.add("filled"); });
  }

  /* ---------- animated counters ---------- */
  var counters = document.querySelectorAll(".stat-num");
  function animateCounter(el){
    var target = parseInt(el.getAttribute("data-count"), 10) || 0;
    if (reducedMotion){ el.textContent = target; return; }
    var start = 0;
    var duration = 900;
    var startTime = null;
    function step(ts){
      if (!startTime) startTime = ts;
      var progress = Math.min((ts - startTime) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(start + (target - start) * eased);
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target;
    }
    requestAnimationFrame(step);
  }
  if ("IntersectionObserver" in window && counters.length){
    var counterObserver = new IntersectionObserver(function(entries, obs){
      entries.forEach(function(entry){
        if (entry.isIntersecting){
          animateCounter(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(function(c){ counterObserver.observe(c); });
  }

  /* ---------- cursor coordinate readout (desktop signature detail) ---------- */
  var coordEl = document.getElementById("coordReadout");
  if (coordEl && window.matchMedia("(min-width: 900px)").matches){
    window.addEventListener("mousemove", function(e){
      var x = String(e.clientX).padStart(3, "0");
      var y = String(e.clientY).padStart(3, "0");
      coordEl.textContent = "X:" + x + " Y:" + y;
    }, { passive: true });
  }

  /* ---------- contact form validation (client-side only) ---------- */
  var form = document.getElementById("contactForm");
  var statusEl = document.getElementById("formStatus");

  function validateField(input, errId){
    var field = input.closest(".field");
    var valid = input.checkValidity();
    field.classList.toggle("invalid", !valid);
    return valid;
  }

  if (form){
    var nameInput = document.getElementById("fName");
    var emailInput = document.getElementById("fEmail");
    var messageInput = document.getElementById("fMessage");

    [nameInput, emailInput, messageInput].forEach(function(input){
      input.addEventListener("blur", function(){ validateField(input); });
      input.addEventListener("input", function(){
        if (input.closest(".field").classList.contains("invalid")) validateField(input);
      });
    });

    form.addEventListener("submit", function(e){
      e.preventDefault();
      var validName = validateField(nameInput);
      var validEmail = validateField(emailInput);
      var validMessage = validateField(messageInput);

      if (validName && validEmail && validMessage){
        statusEl.textContent = "Message ready — this demo form isn't wired to a server yet. Please email directly using the address on the left.";
        form.reset();
      } else {
        statusEl.textContent = "Please fix the highlighted fields.";
      }
    });
  }

})();