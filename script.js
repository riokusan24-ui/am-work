(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // Footer year
  $("#year").textContent = new Date().getFullYear();

  // Mobile nav toggle
  const navToggle = $("#nav-toggle");
  const siteNav = $("#site-nav");

  const setNav = (open) => {
    siteNav.classList.toggle("is-open", open);
    navToggle.setAttribute("aria-expanded", String(open));
  };

  navToggle.addEventListener("click", () => {
    setNav(!siteNav.classList.contains("is-open"));
  });

  $$(".site-nav a").forEach((link) =>
    link.addEventListener("click", () => setNav(false))
  );

  // Project filters
  const filterButtons = $$(".filter-btn");
  const cards = $$(".work-card");

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;

      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });

      cards.forEach((card) => {
        const cats = card.dataset.cats.split(" ");
        const show = filter === "all" || cats.includes(filter) || filter.split(" ").some((f) => cats.includes(f));
        card.hidden = !show;
      });
    });
  });

  // Project preview modal
  const projects = [
    {
      title: "Lumen Studio Site",
      tag: "Web",
      thumb: "thumb-1",
      desc: "A portfolio site for an architecture studio. Built with a fast, image-first layout, a filterable project index and a contact flow that loads in under two seconds on mobile.",
    },
    {
      title: "Brew Diaries",
      tag: "Video",
      thumb: "thumb-2",
      desc: "Six episodes cut from over forty hours of footage. I built the story arc, tightened pacing, and delivered horizontal and vertical versions for YouTube and Reels.",
    },
    {
      title: "Northwind Rebrand",
      tag: "Design",
      thumb: "thumb-3",
      desc: "A logo system, type hierarchy and packaging refresh. The brief was to feel rugged but approachable, and the new identity shipped across three launch markets.",
    },
    {
      title: "Fable Podcast Hub",
      tag: "Web · Design",
      thumb: "thumb-4",
      desc: "A landing page with reusable episode templates and a custom visual identity. Each new episode publishes in under an hour using the same layout system.",
    },
    {
      title: "Product Launch Reel",
      tag: "Video",
      thumb: "thumb-5",
      desc: "A 60-second film mixing motion graphics with product footage. Sound design and a tight cut kept the energy up from the first frame to the call to action.",
    },
    {
      title: "Verde Clinic Booking",
      tag: "Web",
      thumb: "thumb-6",
      desc: "A mobile-first booking flow with fewer steps and clearer error states. Appointment drop-off fell by roughly a third after launch.",
    },
  ];

  const modal = $("#project-modal");
  const modalThumb = $("#modal-thumb");
  const modalTitle = $("#modal-title");
  const modalTag = $("#modal-tag");
  const modalDesc = $("#modal-desc");
  let lastTrigger = null;

  const openModal = (index, trigger) => {
    const p = projects[index];
    if (!p) return;
    lastTrigger = trigger;
    modalThumb.className = `work-thumb modal-thumb ${p.thumb}`;
    modalTitle.textContent = p.title;
    modalTag.textContent = p.tag;
    modalDesc.textContent = p.desc;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    $("#modal-close").focus();
  };

  const closeModal = () => {
    modal.hidden = true;
    document.body.style.overflow = "";
    if (lastTrigger) lastTrigger.focus();
  };

  $$(".link-btn[data-project]").forEach((btn) =>
    btn.addEventListener("click", () => openModal(Number(btn.dataset.project), btn))
  );

  $("#modal-close").addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) closeModal();
  });
  $("#modal-cta").addEventListener("click", closeModal);

  // Copy email to clipboard
  const copyBtn = $("#copy-email");
  copyBtn.addEventListener("click", async () => {
    const email = $("#email-value").textContent.trim();
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      const area = document.createElement("textarea");
      area.value = email;
      area.setAttribute("readonly", "");
      area.style.position = "absolute";
      area.style.left = "-9999px";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    copyBtn.textContent = "Copied!";
    setTimeout(() => (copyBtn.textContent = "Copy"), 1800);
  });

  // Contact form validation
  const form = $("#contact-form");
  const status = $("#form-status");
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  const rules = {
    name: (v) => (v.trim().length < 2 ? "Please enter your name." : ""),
    email: (v) => (!v.trim() ? "Email is required." : !EMAIL_RE.test(v.trim()) ? "Enter a valid email address." : ""),
    service: (v) => (!v ? "Please choose a service." : ""),
    message: (v) => (v.trim().length < 15 ? "Give a few more details (at least 15 characters)." : ""),
  };

  const validateField = (name) => {
    const input = form.elements[name];
    const message = rules[name](input.value);
    const wrap = input.closest(".field");
    const err = $(`.error[data-for="${name}"]`, form);
    err.textContent = message;
    wrap.classList.toggle("invalid", Boolean(message));
    input.setAttribute("aria-invalid", String(Boolean(message)));
    return !message;
  };

  Object.keys(rules).forEach((name) => {
    const input = form.elements[name];
    input.addEventListener("blur", () => validateField(name));
    input.addEventListener("input", () => {
      if (input.closest(".field").classList.contains("invalid")) validateField(name);
    });
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const results = Object.keys(rules).map(validateField);
    const firstBad = Object.keys(rules).find((n) => !validateField(n));

    if (results.every(Boolean)) {
      status.className = "form-status success";
      status.textContent = `Thanks, ${form.elements.name.value.trim()}! Your inquiry is in. I'll reply to ${form.elements.email.value.trim()} soon.`;
      form.reset();
      $$(".field", form).forEach((f) => f.classList.remove("invalid"));
    } else {
      status.className = "form-status fail";
      status.textContent = "Please fix the highlighted fields.";
      form.elements[firstBad].focus();
    }
  });

  // Reveal on scroll
  const revealEls = $$(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }
})();
