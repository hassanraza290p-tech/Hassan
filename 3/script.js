document.documentElement.classList.add("js-enabled");

/* =========================================================
   1. THEME COLOR SWITCHER (With LocalStorage Persistence)
========================================================= */
const themeButtons = document.querySelectorAll(".theme-btn");
const themeMeta = document.querySelector('meta[name="theme-color"]');
const themeBgMap = {
  nebula: "#080b14",
  emerald: "#06100e",
  sunset: "#120b08",
  crimson: "#12070d",
  cyan: "#050d16"
};

function applyTheme(themeName) {
  if (themeName === "nebula") {
    document.documentElement.removeAttribute("data-theme");
  } else {
    document.documentElement.setAttribute("data-theme", themeName);
  }

  themeButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.theme === themeName);
  });

  if (themeMeta && themeBgMap[themeName]) {
    themeMeta.setAttribute("content", themeBgMap[themeName]);
  }

  try {
    localStorage.setItem("portfolio-theme", themeName);
  } catch (e) {
    // Ignore storage restriction errors
  }
}

// Load saved theme on startup
try {
  const savedTheme = localStorage.getItem("portfolio-theme");
  if (savedTheme && themeBgMap[savedTheme]) {
    applyTheme(savedTheme);
  }
} catch (e) {}

themeButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    applyTheme(btn.dataset.theme);
  });
});

/* =========================================================
   2. MOBILE NAVIGATION MENU
========================================================= */
const menuButton = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

if (menuButton && navLinks) {
  menuButton.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Open navigation");
    });
  });
}

/* =========================================================
   3. SCROLL PROGRESS & ACTIVE NAV LINK
========================================================= */
const progressBar = document.querySelector(".scroll-progress");
const sections = [...document.querySelectorAll("main section[id]")];
const sectionLinks = [...document.querySelectorAll(".nav-links a[href^='#']")];

function updateScrollUI() {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const progress = maxScroll > 0 ? (window.scrollY / maxScroll) * 100 : 0;
  if (progressBar) progressBar.style.width = `${progress}%`;

  let current = "home";
  sections.forEach((section) => {
    if (window.scrollY >= section.offsetTop - 160) current = section.id;
  });
  sectionLinks.forEach((link) => {
    link.classList.toggle("active", link.getAttribute("href") === `#${current}`);
  });
}
window.addEventListener("scroll", updateScrollUI, { passive: true });
window.addEventListener("resize", updateScrollUI);
updateScrollUI();

/* =========================================================
   4. TYPEWRITER HERO ROLE ANIMATION
========================================================= */
const typedRoleEl = document.getElementById("typed-role");
if (typedRoleEl) {
  const roles = [
    "Frontend Developer",
    "UI/UX Craftsman",
    "JavaScript Builder",
    "Web Animator"
  ];
  let roleIdx = 0;
  let charIdx = roles[0].length;
  let isDeleting = false;

  function typeLoop() {
    const currentWord = roles[roleIdx];
    if (isDeleting) {
      charIdx--;
    } else {
      charIdx++;
    }
    typedRoleEl.textContent = currentWord.slice(0, charIdx);

    let delay = isDeleting ? 45 : 85;
    if (!isDeleting && charIdx === currentWord.length) {
      delay = 1800;
      isDeleting = true;
    } else if (isDeleting && charIdx === 0) {
      isDeleting = false;
      roleIdx = (roleIdx + 1) % roles.length;
      delay = 350;
    }
    setTimeout(typeLoop, delay);
  }
  setTimeout(typeLoop, 1800);
}

/* =========================================================
   5. 3D TILT CARDS & SPOTLIGHT HOVER
========================================================= */
if (window.matchMedia("(pointer: fine)").matches) {
  document.querySelectorAll(".tilt-card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      card.style.setProperty("--mouse-x", `${x}px`);
      card.style.setProperty("--mouse-y", `${y}px`);

      const rotateX = ((y / rect.height) - 0.5) * -8;
      const rotateY = ((x / rect.width) - 0.5) * 8;
      card.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });

  /* Magnetic Buttons */
  document.querySelectorAll(".magnetic").forEach((btn) => {
    btn.addEventListener("mousemove", (e) => {
      const rect = btn.getBoundingClientRect();
      const offsetX = (e.clientX - rect.left - rect.width / 2) * 0.25;
      const offsetY = (e.clientY - rect.top - rect.height / 2) * 0.25;
      btn.style.transform = `translate(${offsetX}px, ${offsetY}px)`;
    });

    btn.addEventListener("mouseleave", () => {
      btn.style.transform = "";
    });
  });
}

/* =========================================================
   6. AMBIENT THEME-AWARE PARTICLE CANVAS
========================================================= */
const canvas = document.getElementById("bg-particles");
if (canvas && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const ctx = canvas.getContext("2d");
  let particles = [];
  let mouse = { x: null, y: null };

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  window.addEventListener("mousemove", (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  const particleCount = Math.min(45, Math.floor(window.innerWidth / 28));
  for (let i = 0; i < particleCount; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      r: Math.random() * 2 + 1
    });
  }

  function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const rgb = getComputedStyle(document.documentElement)
      .getPropertyValue("--accent-rgb")
      .trim() || "155, 114, 255";

    particles.forEach((p, idx) => {
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
      if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${rgb}, 0.55)`;
      ctx.fill();

      // Connect nearby particles
      for (let j = idx + 1; j < particles.length; j++) {
        const p2 = particles[j];
        const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
        if (dist < 130) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.strokeStyle = `rgba(${rgb}, ${(1 - dist / 130) * 0.16})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      // Subtle mouse connection
      if (mouse.x !== null) {
        const mDist = Math.hypot(p.x - mouse.x, p.y - mouse.y);
        if (mDist < 160) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(${rgb}, ${(1 - mDist / 160) * 0.28})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    });

    requestAnimationFrame(animateParticles);
  }
  animateParticles();
}

/* =========================================================
   7. SCROLL REVEAL OBSERVER
========================================================= */
const animatedElements = document.querySelectorAll(
  ".reveal, .reveal-left, .reveal-right, .reveal-zoom"
);

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );

  animatedElements.forEach((element, index) => {
    element.style.setProperty("--delay", `${(index % 4) * 100}ms`);
    observer.observe(element);
  });
} else {
  animatedElements.forEach((el) => el.classList.add("visible"));
}

/* =========================================================
   8. CUSTOM CURSOR & FORM / YEAR
========================================================= */
const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();

const emailForm = document.getElementById("email-form");
if (emailForm) {
  emailForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(emailForm);
    const firstName = String(formData.get("firstName") || "").trim();
    const lastName = String(formData.get("lastName") || "").trim();
    const senderEmail = String(formData.get("email") || "").trim();
    const message = String(formData.get("message") || "").trim();
    const fullName = [firstName, lastName].filter(Boolean).join(" ");
    const subject = encodeURIComponent(`Portfolio inquiry from ${fullName}`);
    const body = encodeURIComponent(
      `Name: ${fullName}\nEmail: ${senderEmail}\n\nMessage:\n${message}`
    );
    window.location.href = `mailto:your.email@example.com?subject=${subject}&body=${body}`;
    const note = document.getElementById("form-note");
    if (note) {
      note.textContent =
        "Your email app should open with the message filled in. Review it and press Send.";
    }
  });
}

const cursorDot = document.querySelector(".cursor-dot");
const cursorOutline = document.querySelector(".cursor-outline");

if (cursorDot && cursorOutline && window.matchMedia("(pointer: fine)").matches) {
  let mouseX = 0;
  let mouseY = 0;
  let outlineX = 0;
  let outlineY = 0;

  document.addEventListener("mousemove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursorDot.style.left = mouseX + "px";
    cursorDot.style.top = mouseY + "px";
  });

  function animateCursor() {
    outlineX += (mouseX - outlineX) * 0.16;
    outlineY += (mouseY - outlineY) * 0.16;
    cursorOutline.style.left = outlineX + "px";
    cursorOutline.style.top = outlineY + "px";
    requestAnimationFrame(animateCursor);
  }
  animateCursor();

  document.querySelectorAll("a, button").forEach((element) => {
    element.addEventListener("mouseenter", () => cursorOutline.classList.add("hover"));
    element.addEventListener("mouseleave", () => cursorOutline.classList.remove("hover"));
  });

  document.addEventListener("mousedown", () => cursorOutline.classList.add("click"));
  document.addEventListener("mouseup", () => cursorOutline.classList.remove("click"));
}