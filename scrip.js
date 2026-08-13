/* =========================================================
   ZOHAIB ABBAS — PORTFOLIO SCRIPT
========================================================= */
(function () {
  "use strict";

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouch = window.matchMedia("(hover: none), (pointer: coarse)").matches;

  /* ---------------------------------------------------
     THEME TOGGLE (default dark, persisted)
  --------------------------------------------------- */
  const root = document.documentElement;
  const themeToggle = document.getElementById("themeToggle");

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    themeToggle.setAttribute("aria-pressed", theme === "light" ? "true" : "false");
    try { localStorage.setItem("za-theme", theme); } catch (e) { /* ignore */ }
  }

  (function initTheme() {
    let saved = null;
    try { saved = localStorage.getItem("za-theme"); } catch (e) { /* ignore */ }
    applyTheme(saved === "light" ? "light" : "dark");
  })();

  themeToggle.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    applyTheme(next);
  });

  /* ---------------------------------------------------
     NAVBAR: scroll state + active section highlight
  --------------------------------------------------- */
  const navbar = document.getElementById("navbar");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const mobileLinks = Array.from(document.querySelectorAll(".mobile-link"));
  const sections = Array.from(document.querySelectorAll("main .section, .hero"));

  function onScroll() {
    navbar.classList.toggle("scrolled", window.scrollY > 24);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinks.forEach((l) => l.classList.toggle("active", l.dataset.section === id));
          mobileLinks.forEach((l) => l.classList.toggle("active", l.dataset.section === id));
        }
      });
    },
    { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
  );
  sections.forEach((s) => sectionObserver.observe(s));

  /* ---------------------------------------------------
     MOBILE MENU
  --------------------------------------------------- */
  const hamburger = document.getElementById("hamburger");
  const mobileMenu = document.getElementById("mobileMenu");
  const mobileOverlay = document.getElementById("mobileOverlay");

  function toggleMobileMenu(open) {
    hamburger.classList.toggle("open", open);
    hamburger.setAttribute("aria-expanded", String(open));
    mobileMenu.classList.toggle("open", open);
    mobileOverlay.classList.toggle("show", open);
    document.body.style.overflow = open ? "hidden" : "";
  }
  hamburger.addEventListener("click", () => toggleMobileMenu(!mobileMenu.classList.contains("open")));
  mobileOverlay.addEventListener("click", () => toggleMobileMenu(false));
  mobileLinks.forEach((l) => l.addEventListener("click", () => toggleMobileMenu(false)));

  /* ---------------------------------------------------
     RESUME BUTTONS (no file provided — friendly notice)
  --------------------------------------------------- */
  ["resumeBtn", "resumeBtnHero", "resumeBtnMobile"].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("click", (e) => {
      e.preventDefault();
      el.setAttribute("data-tip", "Add your resume.pdf to the project and update this link");
      const original = el.textContent;
      el.textContent = "Resume coming soon";
      setTimeout(() => { el.textContent = original.trim() === "Resume" ? "Resume" : original; }, 1800);
    });
  });
  // Restore label text nicely for the ones with icons
  document.getElementById("resumeBtnHero").addEventListener("click", () => {}, { once: false });

  /* ---------------------------------------------------
     SCROLL REVEAL
  --------------------------------------------------- */
  const revealEls = document.querySelectorAll("[data-reveal]");
  if (prefersReduced) {
    revealEls.forEach((el) => el.classList.add("in-view"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -60px 0px" }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  }

  /* ---------------------------------------------------
     HERO TYPEWRITER
  --------------------------------------------------- */
  const roles = ["Front-End Developer", "React Developer", "JavaScript Developer", "Problem Solver"];
  const typewriterEl = document.getElementById("typewriter");

  function typewriterLoop() {
    if (prefersReduced) {
      typewriterEl.textContent = roles[0];
      return;
    }
    let roleIndex = 0;
    let charIndex = 0;
    let deleting = false;

    function tick() {
      const word = roles[roleIndex];
      if (!deleting) {
        charIndex++;
        typewriterEl.textContent = word.slice(0, charIndex);
        if (charIndex === word.length) {
          deleting = true;
          setTimeout(tick, 1400);
          return;
        }
      } else {
        charIndex--;
        typewriterEl.textContent = word.slice(0, charIndex);
        if (charIndex === 0) {
          deleting = false;
          roleIndex = (roleIndex + 1) % roles.length;
        }
      }
      setTimeout(tick, deleting ? 35 : 65);
    }
    tick();
  }
  typewriterLoop();

  /* ---------------------------------------------------
     ABOUT: animated counters
  --------------------------------------------------- */
  const countEls = document.querySelectorAll("[data-count]");
  const countDecimalEls = document.querySelectorAll("[data-count-decimal]");

  function animateCount(el, target, decimals) {
    const duration = 1200;
    const start = performance.now();
    function frame(now) {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = target * eased;
      el.textContent = decimals ? val.toFixed(1) : Math.round(val);
      if (p < 1) requestAnimationFrame(frame);
      else el.textContent = decimals ? target.toFixed(1) : target;
    }
    requestAnimationFrame(frame);
  }

  const statObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.querySelectorAll("[data-count]").forEach((el) => {
          animateCount(el, Number(el.dataset.count), false);
        });
        entry.target.querySelectorAll("[data-count-decimal]").forEach((el) => {
          animateCount(el, Number(el.dataset.countDecimal), true);
        });
        statObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.4 }
  );
  const aboutStats = document.querySelector(".about-stats");
  if (aboutStats) statObserver.observe(aboutStats);

  /* ---------------------------------------------------
     SKILLS: animated progress rings
  --------------------------------------------------- */
  const RING_CIRC = 2 * Math.PI * 27; // r=27
  const ringObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const ring = entry.target;
        const value = Number(ring.dataset.value);
        const fg = ring.querySelector(".ring-fg");
        const offset = RING_CIRC - (value / 100) * RING_CIRC;
        requestAnimationFrame(() => { fg.style.strokeDashoffset = String(offset); });
        ringObserver.unobserve(ring);
      });
    },
    { threshold: 0.4 }
  );
  document.querySelectorAll(".skill-ring").forEach((r) => {
    r.querySelector(".ring-fg").style.strokeDasharray = String(RING_CIRC);
    ringObserver.observe(r);
  });

  // gradient stroke for rings via a shared SVG def
  const svgDefs = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svgDefs.setAttribute("width", "0");
  svgDefs.setAttribute("height", "0");
  svgDefs.style.position = "absolute";
  svgDefs.innerHTML = `
    <defs>
      <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#4f8cff" />
        <stop offset="100%" stop-color="#c86cf0" />
      </linearGradient>
    </defs>`;
  document.body.prepend(svgDefs);

  /* ---------------------------------------------------
     PROJECTS DATA + RENDER
  --------------------------------------------------- */
  const projects = [
    {
      id: "portfolio",
      category: "Front-End Project",
      icon: "🖥️",
      title: "Portfolio Website",
      shortDesc: "Personal portfolio to showcase projects and skills.",
      longDesc: "A personal portfolio built to present my background, skills and project work to recruiters and collaborators in a clean, modern interface.",
      features: ["Responsive layout across devices", "Dark / light theme", "Smooth scroll navigation", "Animated sections and cards"],
      tech: ["HTML", "CSS", "JavaScript"],
      github: null,
      demo: null,
    },
    {
      id: "chatbot",
      category: "Front-End Project",
      icon: "🤖",
      title: "AI Chatbot",
      shortDesc: "AI-powered chatbot using OpenAI API for smart answers.",
      longDesc: "A conversational chatbot interface that connects to the OpenAI API to generate helpful, context-aware responses in real time.",
      features: ["Real-time AI responses", "Chat-style interface", "API request handling", "Clean, minimal UI"],
      tech: ["JavaScript", "React", "OpenAI API"],
      github: null,
      demo: null,
    },
    {
      id: "voice",
      category: "Front-End Project",
      icon: "🎙️",
      title: "AI Voice Maker",
      shortDesc: "Convert text to realistic AI voice using advanced APIs.",
      longDesc: "A text-to-speech tool that converts written text into natural-sounding AI voice output, built on top of modern voice-synthesis APIs.",
      features: ["Text-to-speech conversion", "Realistic voice output", "Simple input/output UI", "API integration"],
      tech: ["JavaScript", "React", "Voice API"],
      github: null,
      demo: null,
    },
    {
      id: "hotel",
      category: "C++ Project",
      icon: "🏨",
      title: "Hotel Management System",
      shortDesc: "A C++ console application for managing hotel operations.",
      longDesc: "A C++ system built around core OOP principles to handle hotel operations such as room booking and guest records.",
      features: ["Object-oriented structure", "Room & booking management", "File-based data handling", "Menu-driven console interface"],
      tech: ["C++", "OOP"],
      github: null,
      demo: null,
    },
    {
      id: "university",
      category: "C++ Project",
      icon: "🎓",
      title: "University Management System",
      shortDesc: "A C++ system for handling student and course records.",
      longDesc: "A management system for handling student records, courses and academic data, built with strong OOP fundamentals.",
      features: ["Student record management", "Course handling", "OOP-based architecture", "Console-based interaction"],
      tech: ["C++", "OOP"],
      github: null,
      demo: null,
    },
    {
      id: "hospital",
      category: "C++ Project",
      icon: "🏥",
      title: "Hospital Management System",
      shortDesc: "A C++ application for managing patients and hospital records.",
      longDesc: "A hospital record-keeping system managing patient data, appointments and staff information using core C++ concepts.",
      features: ["Patient record management", "OOP-based design", "Structured data handling", "Console-driven workflow"],
      tech: ["C++", "OOP"],
      github: null,
      demo: null,
    },
  ];

  const frontendGrid = document.getElementById("frontendProjects");
  const cppGrid = document.getElementById("cppProjects");

  function projectCardHTML(p) {
    return `
      <article class="proj-card" data-id="${p.id}" tabindex="0">
        <div class="proj-visual">${p.icon}</div>
        <div class="proj-body">
          <h4 class="proj-title">${p.title}</h4>
          <p class="proj-desc">${p.shortDesc}</p>
          <div class="proj-tags">${p.tech.map((t) => `<span>${t}</span>`).join("")}</div>
          <div class="proj-actions">
            <a href="${p.github || "#"}" class="gh-link" ${p.github ? 'target="_blank" rel="noopener"' : ""} data-id="${p.id}">GitHub</a>
            <button class="view-details" data-id="${p.id}">View Details</button>
          </div>
        </div>
      </article>`;
  }

  frontendGrid.innerHTML = projects.filter((p) => p.category === "Front-End Project").map(projectCardHTML).join("");
  cppGrid.innerHTML = projects.filter((p) => p.category === "C++ Project").map(projectCardHTML).join("");

  // GitHub link placeholder behavior
  document.querySelectorAll(".gh-link").forEach((a) => {
    const project = projects.find((p) => p.id === a.dataset.id);
    if (!project.github) {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        const original = a.textContent;
        a.textContent = "Link coming soon";
        setTimeout(() => { a.textContent = original; }, 1600);
      });
    }
  });

  /* ---------------------------------------------------
     PROJECT MODAL
  --------------------------------------------------- */
  const modalOverlay = document.getElementById("modalOverlay");
  const modalVisual = document.getElementById("modalVisual");
  const modalCategory = document.getElementById("modalCategory");
  const modalTitle = document.getElementById("modalTitle");
  const modalDesc = document.getElementById("modalDesc");
  const modalFeatures = document.getElementById("modalFeatures");
  const modalTech = document.getElementById("modalTech");
  const modalGithub = document.getElementById("modalGithub");
  const modalDemo = document.getElementById("modalDemo");
  const modalClose = document.getElementById("modalClose");
  let lastFocused = null;

  function openModal(id) {
    const p = projects.find((proj) => proj.id === id);
    if (!p) return;
    lastFocused = document.activeElement;

    modalVisual.textContent = p.icon;
    modalCategory.textContent = p.category;
    modalTitle.textContent = p.title;
    modalDesc.textContent = p.longDesc;
    modalFeatures.innerHTML = p.features.map((f) => `<li>${f}</li>`).join("");
    modalTech.innerHTML = p.tech.map((t) => `<span>${t}</span>`).join("");

    if (p.github) {
      modalGithub.href = p.github;
      modalGithub.textContent = "GitHub";
      modalGithub.removeAttribute("aria-disabled");
    } else {
      modalGithub.href = "#";
      modalGithub.textContent = "GitHub — link coming soon";
      modalGithub.setAttribute("aria-disabled", "true");
    }
    if (p.demo) {
      modalDemo.href = p.demo;
      modalDemo.textContent = "Live Demo";
      modalDemo.style.display = "inline-flex";
    } else {
      modalDemo.href = "#";
      modalDemo.textContent = "Live Demo — coming soon";
    }

    modalOverlay.classList.add("show");
    document.body.style.overflow = "hidden";
    modalClose.focus();
  }

  function closeModal() {
    modalOverlay.classList.remove("show");
    document.body.style.overflow = "";
    if (lastFocused) lastFocused.focus();
  }

  document.querySelectorAll(".view-details").forEach((btn) => {
    btn.addEventListener("click", () => openModal(btn.dataset.id));
  });
  document.querySelectorAll(".proj-card").forEach((card) => {
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter") openModal(card.dataset.id);
    });
  });
  modalClose.addEventListener("click", closeModal);
  modalOverlay.addEventListener("click", (e) => { if (e.target === modalOverlay) closeModal(); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modalOverlay.classList.contains("show")) closeModal();
  });

  /* ---------------------------------------------------
     PROJECT CARD 3D TILT (desktop only)
  --------------------------------------------------- */
  if (!isTouch && !prefersReduced) {
    document.querySelectorAll(".proj-card").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(800px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg) translateY(-4px)`;
      });
      card.addEventListener("mouseleave", () => { card.style.transform = ""; });
    });
  }

  /* ---------------------------------------------------
     CUSTOM CURSOR (desktop only)
  --------------------------------------------------- */
  if (!isTouch) {
    const dot = document.getElementById("cursorDot");
    const ring = document.getElementById("cursorRing");
    let mx = 0, my = 0, rx = 0, ry = 0;

    window.addEventListener("mousemove", (e) => {
      mx = e.clientX; my = e.clientY;
      dot.style.left = mx + "px"; dot.style.top = my + "px";
    });

    function ringLoop() {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      ring.style.left = rx + "px"; ring.style.top = ry + "px";
      requestAnimationFrame(ringLoop);
    }
    ringLoop();

    document.querySelectorAll("a, button, .proj-card, input, textarea").forEach((el) => {
      el.addEventListener("mouseenter", () => ring.classList.add("hovering"));
      el.addEventListener("mouseleave", () => ring.classList.remove("hovering"));
    });
  }

  /* ---------------------------------------------------
     CONTACT FORM VALIDATION (no backend — front-end only)
  --------------------------------------------------- */
  const form = document.getElementById("contactForm");
  const formNote = document.getElementById("formNote");

  function setError(fieldId, message) {
    const input = document.getElementById(fieldId);
    const err = document.getElementById("err-" + fieldId.replace("cf-", ""));
    if (message) {
      input.classList.add("invalid");
      err.textContent = message;
    } else {
      input.classList.remove("invalid");
      err.textContent = "";
    }
  }

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    formNote.textContent = "";

    const name = document.getElementById("cf-name").value.trim();
    const email = document.getElementById("cf-email").value.trim();
    const subject = document.getElementById("cf-subject").value.trim();
    const message = document.getElementById("cf-message").value.trim();

    let valid = true;
    if (name.length < 2) { setError("cf-name", "Please enter your name."); valid = false; }
    else setError("cf-name", "");

    if (!isValidEmail(email)) { setError("cf-email", "Please enter a valid email address."); valid = false; }
    else setError("cf-email", "");

    if (subject.length < 3) { setError("cf-subject", "Please add a short subject."); valid = false; }
    else setError("cf-subject", "");

    if (message.length < 10) { setError("cf-message", "Message should be at least 10 characters."); valid = false; }
    else setError("cf-message", "");

    if (!valid) return;

    // No backend is connected yet — structured here for future integration
    // (e.g. fetch('/api/contact', { method:'POST', body: JSON.stringify({name,email,subject,message}) }))
    formNote.textContent = "Thanks — this form isn't wired to a backend yet, but your message looks good to send once it is.";
    form.reset();
  });
})();