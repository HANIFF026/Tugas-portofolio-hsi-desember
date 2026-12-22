document.addEventListener("DOMContentLoaded", () => {
  const toastContainer = document.getElementById("toastContainer");
  function showToast(message) {
    const toast = document.createElement("div");
    toast.className = "toast-item";
    toast.textContent = message;
    toastContainer.appendChild(toast);
    setTimeout(() => toast.remove(), 2800);
  }

  // PRELOADER
  const preloader = document.getElementById("hnff-preloader");
  const loaderBar = document.getElementById("hnffLoaderBar");
  const loaderPct = document.getElementById("hnffLoaderPct");
  let pct = 0;
  const loadTimer = setInterval(() => {
    pct = Math.min(100, pct + Math.floor(Math.random() * 22 + 12));
    if (loaderBar) loaderBar.style.width = `${pct}%`;
    if (loaderPct) loaderPct.textContent = `${pct}%`;
    if (pct >= 100) {
      clearInterval(loadTimer);
      setTimeout(() => preloader?.classList.add("hidden"), 250);
    }
  }, 90);

  // THEME (MODE MALAM & SIANG)
  const html = document.documentElement;
  const themeBtn = document.getElementById("theme-toggle");
  const savedTheme = localStorage.getItem("hnff-theme");
  if (savedTheme) html.setAttribute("data-theme", savedTheme);

  function updateThemeIcon() {
    const isDark = html.getAttribute("data-theme") === "dark";
    themeBtn.innerHTML = isDark ? '<i class="fa fa-sun"></i>' : '<i class="fa fa-moon"></i>';
  }
  function toggleTheme() {
    const next = html.getAttribute("data-theme") === "dark" ? "light" : "dark";
    html.setAttribute("data-theme", next);
    localStorage.setItem("hnff-theme", next);
    updateThemeIcon();
    showToast(`Tema diubah ke mode ${next === "dark" ? "Malam (Dark)" : "Siang (Light)"}`);
  }
  updateThemeIcon();
  themeBtn?.addEventListener("click", toggleTheme);

  // MOBILE MENU
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const navLinks = document.getElementById("navLinks");
  mobileMenuBtn?.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");
    mobileMenuBtn.setAttribute("aria-expanded", String(open));
  });
  navLinks?.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => navLinks.classList.remove("open"))
  );

  // CURSOR GLOW, SPECULAR & 3D TILT (Hanya perangkat pointer halus / desktop)
  const isFinePointer = window.matchMedia("(pointer: fine)").matches;
  const cursorGlow = document.getElementById("cursorGlow");
  if (isFinePointer) {
    window.addEventListener("mousemove", (e) => {
      if (cursorGlow) {
        cursorGlow.style.left = `${e.clientX}px`;
        cursorGlow.style.top = `${e.clientY}px`;
      }
    });
    document.querySelectorAll(".liquid-surface").forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        el.style.setProperty("--mx", `${x}px`);
        el.style.setProperty("--my", `${y}px`);
        if (el.classList.contains("tilt-3d")) {
          const rx = ((y - r.height / 2) / r.height) * -5;
          const ry = ((x - r.width / 2) / r.width) * 5;
          el.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(6px)`;
        }
      });
      el.addEventListener("mouseleave", () => {
        if (el.classList.contains("tilt-3d")) {
          el.style.transform = "";
        }
      });
    });
  }

  // SMOOTH SCROLL REVEAL
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

  // SCROLL PROGRESS, SPY & BACK TO TOP
  const progressBar = document.getElementById("scrollProgress");
  const backToTop = document.getElementById("backToTop");
  const sections = document.querySelectorAll("main section[id]");
  const navAnchors = document.querySelectorAll(".nav-links a");

  window.addEventListener("scroll", () => {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrolled = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
    if (progressBar) progressBar.style.width = `${scrolled}%`;
    backToTop?.classList.toggle("show", window.scrollY > 400);

    let current = "beranda";
    sections.forEach((sec) => {
      if (window.scrollY >= sec.offsetTop - 160) current = sec.id;
    });
    navAnchors.forEach((a) => {
      a.classList.toggle("active", a.getAttribute("href") === `#${current}`);
    });
  });
  backToTop?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  // COUNTER
  document.querySelectorAll("[data-count]").forEach((el) => {
    const target = Number(el.dataset.count);
    let current = 0;
    const step = setInterval(() => {
      current++;
      el.textContent = current;
      if (current >= target) clearInterval(step);
    }, 100);
  });

  // FILTER & SEARCH IT
  const filterChips = document.querySelectorAll(".filter-chip");
  const itSearch = document.getElementById("itSearchInput");
  const itCards = document.querySelectorAll("#itCardsGrid article");
  const itEmpty = document.getElementById("itEmptyMsg");
  let activeFilter = "all";

  function applyItFilter() {
    const q = (itSearch?.value || "").toLowerCase().trim();
    let visible = 0;
    itCards.forEach((card) => {
      const cats = (card.dataset.category || "").split(" ");
      const matchesCat = activeFilter === "all" || cats.includes(activeFilter);
      const matchesText = card.textContent.toLowerCase().includes(q);
      const show = matchesCat && matchesText;
      card.style.display = show ? "" : "none";
      if (show) visible++;
    });
    if (itEmpty) itEmpty.hidden = visible > 0;
  }
  filterChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      filterChips.forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      activeFilter = chip.dataset.filter;
      applyItFilter();
    });
  });
  itSearch?.addEventListener("input", applyItFilter);

  // MODAL LIGHTBOX
  const mediaModal = document.getElementById("mediaModal");
  const mediaTitle = document.getElementById("mediaModalTitle");
  const mediaBody = document.getElementById("mediaModalBody");
  function openModal(title, src) {
    mediaTitle.textContent = title;
    const isVideo = /\.(mp4|webm|ogg)$/i.test(src);
    mediaBody.innerHTML = isVideo
      ? `<video src="${src}" controls autoplay></video>`
      : `<img src="${src}" alt="${title}" />`;
    mediaModal.hidden = false;
  }
  function closeModal() {
    mediaModal.hidden = true;
    mediaBody.innerHTML = "";
  }
  document.querySelectorAll("[data-modal-src]").forEach((btn) => {
    btn.addEventListener("click", () => openModal(btn.dataset.modalTitle, btn.dataset.modalSrc));
  });
  document.getElementById("mediaModalClose")?.addEventListener("click", closeModal);
  document.getElementById("mediaModalBackdrop")?.addEventListener("click", closeModal);

  // TERMINAL
  const termForm = document.getElementById("terminalForm");
  const termInput = document.getElementById("terminalInput");
  const termOut = document.getElementById("terminalOutput");
  const termCommands = {
    help: "Perintah: help, about, skills, projects, contact, theme, clear",
    about: "Hanif (HNFF) — Web Developer & Santri Pembelajar.",
    skills: "HTML5, CSS3, JavaScript, React JS, Git & GitHub, 3D UI.",
    projects: "8 proyek IT aktif: SKL 2, React JS, Voting Motor, Kantin HSI BS, dll.",
    contact: "GitHub: https://github.com/haniff026",
  };
  termForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const raw = termInput.value.trim().toLowerCase();
    if (!raw) return;
    if (raw === "clear") {
      termOut.innerHTML = "";
    } else if (raw === "theme") {
      toggleTheme();
      termOut.innerHTML += `<p>Theme switched.</p>`;
    } else {
      const reply = termCommands[raw] || `Perintah '${raw}' tidak ditemukan. Ketik 'help'.`;
      termOut.innerHTML += `<p><span class="term-prompt">$ ${raw}</span><br/>${reply}</p>`;
    }
    termOut.scrollTop = termOut.scrollHeight;
    termInput.value = "";
  });

  // 3D ORBITAL CAROUSEL
  const orbitItems = Array.from(document.querySelectorAll(".carousel-item"));
  const orbitDots = Array.from(document.querySelectorAll(".orbital-dot"));
  const orbitIndexEl = document.getElementById("orbitalIndex");
  const orbitTitleEl = document.getElementById("orbitalActiveTitle");
  let activeOrbit = 0;
  let playing = true;

  function renderOrbit() {
    const total = orbitItems.length;
    orbitItems.forEach((item, i) => {
      item.classList.remove("active", "prev", "next");
      if (i === activeOrbit) item.classList.add("active");
      else if (i === (activeOrbit - 1 + total) % total) item.classList.add("prev");
      else if (i === (activeOrbit + 1) % total) item.classList.add("next");
    });
    orbitDots.forEach((d, i) => d.classList.toggle("active", i === activeOrbit));
    if (orbitIndexEl) orbitIndexEl.textContent = `0${activeOrbit + 1} / 0${total}`;
    if (orbitTitleEl) orbitTitleEl.textContent = orbitItems[activeOrbit].dataset.title || "";
  }
  function stepOrbit(dir) {
    activeOrbit = (activeOrbit + dir + orbitItems.length) % orbitItems.length;
    renderOrbit();
  }
  setInterval(() => { if (playing) stepOrbit(1); }, 3600);
  document.getElementById("prevOrbit")?.addEventListener("click", () => stepOrbit(-1));
  document.getElementById("nextOrbit")?.addEventListener("click", () => stepOrbit(1));
  document.getElementById("burstOrbit")?.addEventListener("click", () => {
    stepOrbit(1);
    setTimeout(() => stepOrbit(1), 240);
  });
  document.getElementById("toggleOrbit")?.addEventListener("click", (e) => {
    playing = !playing;
    e.currentTarget.innerHTML = playing ? '<i class="fa fa-pause"></i> Jeda' : '<i class="fa fa-play"></i> Putar';
  });
  orbitDots.forEach((dot) =>
    dot.addEventListener("click", () => {
      activeOrbit = Number(dot.dataset.index);
      renderOrbit();
    })
  );
  orbitItems.forEach((item) =>
    item.addEventListener("click", () => {
      const idx = Number(item.dataset.index);
      if (idx !== activeOrbit) {
        activeOrbit = idx;
        renderOrbit();
      }
    })
  );
  renderOrbit();

  // COPY LINK
  document.getElementById("copyPortfolioBtn")?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast("Link portofolio berhasil disalin!");
    } catch {
      showToast("Gagal menyalin link.");
    }
  });

  // COMMAND PALETTE
  const cmdModal = document.getElementById("cmdModal");
  const cmdInput = document.getElementById("cmdInput");
  const cmdList = document.getElementById("cmdList");
  const cmdActions = [
    { label: "Ke Beranda", icon: "fa-home", run: () => (location.hash = "#beranda") },
    { label: "Ke Tentang & Terminal", icon: "fa-terminal", run: () => (location.hash = "#tentang") },
    { label: "Ke Portofolio Diniyyah", icon: "fa-book-open", run: () => (location.hash = "#diniyyah") },
    { label: "Ke Proyek IT", icon: "fa-code", run: () => (location.hash = "#it") },
    { label: "Ke Bahasa Inggris", icon: "fa-language", run: () => (location.hash = "#bahasa-inggris") },
    { label: "Ke Keseharian (3D Orbit)", icon: "fa-atom", run: () => (location.hash = "#kebiasaanku") },
    { label: "Ke Kontak", icon: "fa-envelope", run: () => (location.hash = "#kontak") },
    { label: "Ganti Tema Malam / Siang", icon: "fa-adjust", run: toggleTheme },
  ];

  function renderCmd(query = "") {
    const q = query.toLowerCase();
    cmdList.innerHTML = "";
    cmdActions
      .filter((a) => a.label.toLowerCase().includes(q))
      .forEach((a) => {
        const li = document.createElement("li");
        const btn = document.createElement("button");
        btn.type = "button";
        btn.innerHTML = `<i class="fa ${a.icon}"></i> ${a.label}`;
        btn.addEventListener("click", () => {
          a.run();
          cmdModal.hidden = true;
        });
        li.appendChild(btn);
        cmdList.appendChild(li);
      });
  }
  function openCmd() {
    cmdModal.hidden = false;
    cmdInput.value = "";
    renderCmd();
    setTimeout(() => cmdInput.focus(), 50);
  }
  document.getElementById("cmdTriggerBtn")?.addEventListener("click", openCmd);
  document.getElementById("openCmdFromHero")?.addEventListener("click", openCmd);
  document.getElementById("cmdBackdrop")?.addEventListener("click", () => (cmdModal.hidden = true));
  cmdInput?.addEventListener("input", () => renderCmd(cmdInput.value));

  window.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      cmdModal.hidden ? openCmd() : (cmdModal.hidden = true);
    } else if (e.key === "Escape") {
      cmdModal.hidden = true;
      closeModal();
    } else if (e.key === "/" && document.activeElement.tagName !== "INPUT") {
      e.preventDefault();
      itSearch?.focus();
    }
  });
});