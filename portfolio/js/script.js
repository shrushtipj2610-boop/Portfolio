const loader = document.querySelector("#loader");
const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector("#navLinks");
const themeToggle = document.querySelector(".theme-toggle");
const themeIcon = document.querySelector(".theme-icon");
const typedText = document.querySelector("#typedText");
const modal = document.querySelector("#projectModal");
const modalTitle = document.querySelector("#modalTitle");
const modalDescription = document.querySelector("#modalDescription");
const modalImage = document.querySelector("#modalImage");
const modalGithub = document.querySelector("#modalGithub");
const modalLive = document.querySelector("#modalLive");
const modalClose = document.querySelector(".modal-close");
const skillModal = document.querySelector("#skillModal");
const skillClose = document.querySelector(".skill-close");
const skillModalIcon = document.querySelector("#skillModalIcon");
const skillModalTitle = document.querySelector("#skillModalTitle");
const skillModalDescription = document.querySelector("#skillModalDescription");
const skillModalExperience = document.querySelector("#skillModalExperience");
const skillModalProjects = document.querySelector("#skillModalProjects");
const skillModalBar = document.querySelector("#skillModalBar");
const canvas = document.querySelector("#liquidCanvas");
const ctx = canvas.getContext("2d");

const typingWords = [
  "modern interfaces",
  "Figma designs",
  "frontend projects",
  "useful experiences"
];

let wordIndex = 0;
let letterIndex = 0;
let deleting = false;
let streams = [];
let liquidTime = 0;
let pixelRatio = 1;
const pointer = {
  x: window.innerWidth * 0.5,
  y: window.innerHeight * 0.5,
  targetX: window.innerWidth * 0.5,
  targetY: window.innerHeight * 0.5
};

window.addEventListener("load", () => {
  setTimeout(() => loader.classList.add("hidden"), 650);
});

function applyTheme(theme) {
  document.body.classList.toggle("light-mode", theme === "light");
  themeIcon.textContent = theme === "light" ? "L" : "D";
  localStorage.setItem("portfolio-theme", theme);
}

applyTheme(localStorage.getItem("portfolio-theme") || "dark");

themeToggle.addEventListener("click", () => {
  const nextTheme = document.body.classList.contains("light-mode") ? "dark" : "light";
  applyTheme(nextTheme);
});

menuToggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  document.body.classList.toggle("nav-open", isOpen);
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    document.body.classList.remove("nav-open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

function typeLoop() {
  const word = typingWords[wordIndex];

  if (deleting) {
    letterIndex -= 1;
  } else {
    letterIndex += 1;
  }

  typedText.textContent = word.slice(0, letterIndex);

  if (!deleting && letterIndex === word.length) {
    deleting = true;
    setTimeout(typeLoop, 1100);
    return;
  }

  if (deleting && letterIndex === 0) {
    deleting = false;
    wordIndex = (wordIndex + 1) % typingWords.length;
  }

  setTimeout(typeLoop, deleting ? 45 : 85);
}

typeLoop();

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.16 }
);

document.querySelectorAll(".reveal").forEach((section) => revealObserver.observe(section));

document.querySelectorAll(".tilt-card").forEach((card) => {
  card.addEventListener("mousemove", (event) => {
    const rect = card.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const rotateX = ((y / rect.height) - 0.5) * -8;
    const rotateY = ((x / rect.width) - 0.5) * 8;

    card.style.transform = `translateY(-10px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
  });

  card.addEventListener("mouseleave", () => {
    card.style.transform = "";
  });
});

function openProjectModal(card) {
  modalTitle.textContent = card.dataset.title;
  modalDescription.textContent = card.dataset.description;
  modalImage.src = card.dataset.image;
  modalImage.alt = `${card.dataset.title} preview`;
  modalGithub.href = card.dataset.github || "#";
  modalLive.href = card.dataset.live || "#";
  modalGithub.classList.toggle("is-hidden", !card.dataset.github);
  modalLive.classList.toggle("is-hidden", !card.dataset.live);
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
}

document.querySelectorAll(".project-card").forEach((card) => {
  card.addEventListener("click", (event) => {
    if (event.target.closest("a")) return;
    openProjectModal(card);
  });

  card.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openProjectModal(card);
    }
  });
});

function closeProjectModal() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
}

function openSkillModal(card) {
  const level = Number(card.dataset.level || 0);

  skillModalIcon.textContent = card.querySelector("i").textContent;
  skillModalTitle.textContent = card.dataset.skill;
  skillModalDescription.textContent = card.dataset.description;
  skillModalExperience.textContent = card.dataset.experience;
  skillModalProjects.textContent = card.dataset.projects;
  skillModalBar.style.width = "0%";
  skillModal.classList.add("open");
  skillModal.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");

  requestAnimationFrame(() => {
    skillModalBar.style.width = `${level}%`;
  });
}

function closeSkillModal() {
  skillModal.classList.remove("open");
  skillModal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
}

document.querySelectorAll(".skill-card").forEach((card) => {
  card.addEventListener("click", () => openSkillModal(card));
});

modalClose.addEventListener("click", closeProjectModal);

modal.addEventListener("click", (event) => {
  if (event.target === modal) closeProjectModal();
});

skillClose.addEventListener("click", closeSkillModal);

skillModal.addEventListener("click", (event) => {
  if (event.target === skillModal) closeSkillModal();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && modal.classList.contains("open")) {
    closeProjectModal();
  }

  if (event.key === "Escape" && skillModal.classList.contains("open")) {
    closeSkillModal();
  }
});

function setActiveNav() {
  const sections = document.querySelectorAll("header[id], main section[id]");
  const navItems = document.querySelectorAll(".nav-links a");
  let currentId = "home";

  sections.forEach((section) => {
    const top = section.getBoundingClientRect().top;
    if (top <= 140) currentId = section.id;
  });

  navItems.forEach((item) => {
    item.classList.toggle("active", item.getAttribute("href") === `#${currentId}`);
  });
}

window.addEventListener("scroll", setActiveNav);
setActiveNav();

function createStream(index) {
  const height = window.innerHeight;
  const width = window.innerWidth;

  return {
    offsetY: (index / 9) * height + (Math.random() - 0.5) * 180,
    amplitude: 58 + Math.random() * 126,
    frequency: 0.0018 + Math.random() * 0.0026,
    phase: Math.random() * Math.PI * 2,
    drift: 0.0018 + Math.random() * 0.0034,
    thickness: 1.8 + Math.random() * 5.6,
    alpha: 0.11 + Math.random() * 0.16,
    hueShift: index % 2,
    xInset: width * (0.08 + Math.random() * 0.14)
  };
}

function resizeCanvas() {
  pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * pixelRatio);
  canvas.height = Math.floor(window.innerHeight * pixelRatio);
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  const count = window.innerWidth < 720 ? 7 : 10;
  streams = Array.from({ length: count }, (_, index) => createStream(index));
}

function drawLiquidStream(stream, index) {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const cursorPull = Math.max(0, 1 - Math.abs(pointer.y - stream.offsetY) / height);
  const pullStrength = cursorPull * 38;
  const time = liquidTime * stream.drift + stream.phase;
  const gradient = ctx.createLinearGradient(stream.xInset, stream.offsetY, width - stream.xInset, stream.offsetY + 80);

  if (stream.hueShift) {
    gradient.addColorStop(0, `rgba(3, 14, 22, 0)`);
    gradient.addColorStop(0.22, `rgba(25, 115, 166, ${stream.alpha * 0.46})`);
    gradient.addColorStop(0.5, `rgba(73, 215, 255, ${stream.alpha})`);
    gradient.addColorStop(0.68, `rgba(207, 255, 246, ${stream.alpha * 0.42})`);
    gradient.addColorStop(1, `rgba(3, 14, 22, 0)`);
  } else {
    gradient.addColorStop(0, `rgba(2, 12, 10, 0)`);
    gradient.addColorStop(0.2, `rgba(55, 68, 190, ${stream.alpha * 0.5})`);
    gradient.addColorStop(0.48, `rgba(155, 124, 255, ${stream.alpha})`);
    gradient.addColorStop(0.72, `rgba(73, 215, 255, ${stream.alpha * 0.4})`);
    gradient.addColorStop(1, `rgba(2, 12, 10, 0)`);
  }

  ctx.beginPath();

  for (let x = -120; x <= width + 120; x += 28) {
    const cursorDistance = Math.abs(x - pointer.x);
    const cursorWave = Math.max(0, 1 - cursorDistance / 440) * pullStrength;
    const baseWave = Math.sin(x * stream.frequency + time) * stream.amplitude;
    const secondaryWave = Math.sin(x * stream.frequency * 2.1 - time * 1.4 + index) * stream.amplitude * 0.22;
    const y = stream.offsetY + baseWave + secondaryWave + cursorWave;

    if (x === -120) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  }

  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.shadowColor = stream.hueShift ? "rgba(73, 215, 255, 0.42)" : "rgba(155, 124, 255, 0.42)";
  ctx.shadowBlur = 24 + stream.thickness * 5;
  ctx.strokeStyle = gradient;
  ctx.lineWidth = stream.thickness;
  ctx.stroke();

  ctx.shadowBlur = 0;
  ctx.strokeStyle = stream.hueShift ? "rgba(210, 255, 248, 0.08)" : "rgba(226, 218, 255, 0.08)";
  ctx.lineWidth = Math.max(0.65, stream.thickness * 0.28);
  ctx.stroke();
}

function drawLiquidBackground() {
  const width = window.innerWidth;
  const height = window.innerHeight;

  pointer.x += (pointer.targetX - pointer.x) * 0.055;
  pointer.y += (pointer.targetY - pointer.y) * 0.055;
  liquidTime += 1;

  document.documentElement.style.setProperty("--cursor-x", `${pointer.x}px`);
  document.documentElement.style.setProperty("--cursor-y", `${pointer.y}px`);
  document.documentElement.style.setProperty("--cursor-dx", `${(pointer.x - width / 2) * -0.012}px`);
  document.documentElement.style.setProperty("--cursor-dy", `${(pointer.y - height / 2) * -0.012}px`);

  ctx.clearRect(0, 0, width, height);
  ctx.globalCompositeOperation = "source-over";

  const depthGradient = ctx.createRadialGradient(pointer.x, pointer.y, 40, pointer.x, pointer.y, Math.max(width, height) * 0.72);
  depthGradient.addColorStop(0, "rgba(155, 124, 255, 0.09)");
  depthGradient.addColorStop(0.36, "rgba(8, 47, 57, 0.04)");
  depthGradient.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = depthGradient;
  ctx.fillRect(0, 0, width, height);

  ctx.globalCompositeOperation = "lighter";
  streams.forEach(drawLiquidStream);
  ctx.globalCompositeOperation = "source-over";

  requestAnimationFrame(drawLiquidBackground);
}

window.addEventListener("pointermove", (event) => {
  pointer.targetX = event.clientX;
  pointer.targetY = event.clientY;
});

window.addEventListener("resize", resizeCanvas);
resizeCanvas();
drawLiquidBackground();
