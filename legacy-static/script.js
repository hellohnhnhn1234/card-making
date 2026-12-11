/* =========================================================
   LUXURY WEDDING INVITATION — INTERACTIONS & ANIMATIONS
   ========================================================= */

const EVENT_CONFIG = {
  title: "Aarav & Meera — Wedding Celebration",
  description:
    "Together with their families, Aarav & Meera invite you to share in the joy of their wedding celebration.",
  location: "The Grand Bhavan, Sardar Patel Road, Navrangpura, Ahmedabad, Gujarat 380009",
  startISO: "2027-02-14T19:00:00+05:30",
  endISO: "2027-02-14T23:30:00+05:30",
  // UTC format for ICS & Google Calendar: 14 Feb 2027 13:30 UTC -> 18:00 UTC
  startUTC: "20270214T133000Z",
  endUTC: "20270214T180000Z",
};

document.addEventListener("DOMContentLoaded", () => {
  const body = document.body;
  const curtain = document.getElementById("envelope-curtain");
  const openBtn = document.getElementById("open-invite-btn");
  const mainEl = document.getElementById("invitation-main");
  const floatingBar = document.getElementById("floating-bar");
  const toastEl = document.getElementById("toast");

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Lock scroll while envelope cover is closed
  body.classList.add("curtain-locked");

  /* -------------------------------------------------------
     1. AMBIENT PETALS & CONFETTI BURST CANVAS
     ------------------------------------------------------- */
  const canvas = document.getElementById("petals-canvas");
  const ctx = canvas.getContext("2d");
  let particles = [];
  let animationFrameId = null;

  const PETAL_COLORS = [
    "rgba(198, 165, 107, 0.55)",
    "rgba(218, 190, 138, 0.5)",
    "rgba(214, 152, 120, 0.45)",
    "rgba(235, 221, 195, 0.65)",
  ];

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function createPetal(isBurst = false) {
    const w = canvas.width;
    const h = canvas.height;
    if (isBurst) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.5 + Math.random() * 6.5;
      return {
        x: w / 2,
        y: h / 2,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        size: 4 + Math.random() * 5.5,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.14,
        color: PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)],
        life: 1,
        decay: 0.008 + Math.random() * 0.008,
        isBurst: true,
      };
    }

    return {
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.45,
      vy: 0.35 + Math.random() * 0.65,
      size: 3.5 + Math.random() * 4.5,
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.02,
      swayOffset: Math.random() * Math.PI * 2,
      color: PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)],
      life: 1,
      isBurst: false,
    };
  }

  function initPetals() {
    if (prefersReducedMotion) return;
    resizeCanvas();
    const count = Math.min(28, Math.floor(window.innerWidth / 45));
    particles = Array.from({ length: count }, () => createPetal(false));
    renderPetals();
  }

  function triggerBurst(amount = 46) {
    if (prefersReducedMotion) return;
    for (let i = 0; i < amount; i++) {
      particles.push(createPetal(true));
    }
  }

  function renderPetals() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      if (p.isBurst) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.09; // gentle gravity
        p.vx *= 0.985;
        p.rotation += p.rotSpeed;
        p.life -= p.decay;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
      } else {
        p.swayOffset += 0.015;
        p.x += p.vx + Math.sin(p.swayOffset) * 0.3;
        p.y += p.vy;
        p.rotation += p.rotSpeed;

        if (p.y > canvas.height + 16) {
          p.y = -16;
          p.x = Math.random() * canvas.width;
        }
        if (p.x > canvas.width + 16) p.x = -16;
        if (p.x < -16) p.x = canvas.width + 16;
      }

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.globalAlpha = p.isBurst ? Math.max(0, p.life) : 0.85;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.56, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    animationFrameId = requestAnimationFrame(renderPetals);
  }

  window.addEventListener("resize", resizeCanvas);
  initPetals();

  /* -------------------------------------------------------
     2. GATEFOLD ENVELOPE OPENING
     ------------------------------------------------------- */
  function openInvitation() {
    if (curtain.classList.contains("is-opening")) return;

    triggerBurst(52);
    curtain.classList.add("is-opening");
    body.classList.remove("curtain-locked");
    body.classList.add("is-open");
    mainEl.removeAttribute("aria-hidden");

    setTimeout(() => {
      curtain.classList.add("is-done");
      floatingBar.classList.add("is-visible");
    }, 1150);
  }

  openBtn.addEventListener("click", openInvitation);

  /* -------------------------------------------------------
     3. SCROLL-TRIGGERED REVEALS
     ------------------------------------------------------- */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -30px 0px" }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* -------------------------------------------------------
     4. LIVE COUNTDOWN TIMER
     ------------------------------------------------------- */
  const targetTime = new Date(EVENT_CONFIG.startISO).getTime();
  const cdDays = document.getElementById("cd-days");
  const cdHours = document.getElementById("cd-hours");
  const cdMinutes = document.getElementById("cd-minutes");
  const cdSeconds = document.getElementById("cd-seconds");

  function setDigit(el, value) {
    const formatted = String(value).padStart(2, "0");
    if (el.textContent !== formatted) {
      el.textContent = formatted;
      el.classList.remove("tick");
      void el.offsetWidth; // trigger reflow for restartable animation
      el.classList.add("tick");
    }
  }

  function updateCountdown() {
    const now = Date.now();
    const diff = Math.max(0, targetTime - now);

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    setDigit(cdDays, days);
    setDigit(cdHours, hours);
    setDigit(cdMinutes, minutes);
    setDigit(cdSeconds, seconds);
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* -------------------------------------------------------
     5. CALENDAR (.ICS DOWNLOAD & GOOGLE CALENDAR)
     ------------------------------------------------------- */
  const googleCalLink = document.getElementById("google-cal-link");
  const googleParams = new URLSearchParams({
    action: "TEMPLATE",
    text: EVENT_CONFIG.title,
    dates: `${EVENT_CONFIG.startUTC}/${EVENT_CONFIG.endUTC}`,
    details: EVENT_CONFIG.description,
    location: EVENT_CONFIG.location,
  });
  googleCalLink.href = `https://calendar.google.com/calendar/render?${googleParams.toString()}`;

  function downloadICS() {
    const icsContent = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Luxury Wedding Invitation//EN",
      "BEGIN:VEVENT",
      `UID:aarav-meera-2027@wedding.invite`,
      `DTSTAMP:${EVENT_CONFIG.startUTC}`,
      `DTSTART:${EVENT_CONFIG.startUTC}`,
      `DTEND:${EVENT_CONFIG.endUTC}`,
      `SUMMARY:${EVENT_CONFIG.title}`,
      `DESCRIPTION:${EVENT_CONFIG.description}`,
      `LOCATION:${EVENT_CONFIG.location}`,
      "BEGIN:VALARM",
      "TRIGGER:-P1D",
      "ACTION:DISPLAY",
      "DESCRIPTION:Reminder: Aarav & Meera's Wedding is tomorrow!",
      "END:VALARM",
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "Aarav-and-Meera-Wedding.ics";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast("Calendar invite downloaded");
  }

  document.getElementById("download-ics-btn").addEventListener("click", downloadICS);

  /* -------------------------------------------------------
     6. FLOATING BAR ACTIONS (SAVE DATE & SHARE)
     ------------------------------------------------------- */
  document.getElementById("bar-save-date").addEventListener("click", () => {
    document.getElementById("calendar").scrollIntoView({ behavior: "smooth" });
  });

  document.getElementById("bar-share").addEventListener("click", async () => {
    const shareData = {
      title: EVENT_CONFIG.title,
      text: "You're invited to celebrate the wedding of Aarav & Meera on 14th February 2027.",
      url: window.location.href,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch {
        // User cancelled or share failed; fall back to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast("Invitation link copied to clipboard");
    } catch {
      showToast("Share this page URL with your guests");
    }
  });

  /* -------------------------------------------------------
     7. RSVP MODAL
     ------------------------------------------------------- */
  const rsvpModal = document.getElementById("rsvp-modal");
  const rsvpForm = document.getElementById("rsvp-form");
  const rsvpSuccess = document.getElementById("rsvp-success");
  const openRsvpBtn = document.getElementById("open-rsvp-btn");
  const closeRsvpBtn = document.getElementById("close-rsvp-btn");

  function openModal() {
    rsvpModal.hidden = false;
    rsvpForm.hidden = false;
    rsvpSuccess.hidden = true;
    rsvpForm.reset();
  }

  function closeModal() {
    rsvpModal.hidden = true;
  }

  openRsvpBtn.addEventListener("click", openModal);
  closeRsvpBtn.addEventListener("click", closeModal);
  rsvpModal.addEventListener("click", (e) => {
    if (e.target === rsvpModal) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !rsvpModal.hidden) closeModal();
  });

  rsvpForm.addEventListener("submit", (e) => {
    e.preventDefault();
    rsvpForm.hidden = true;
    rsvpSuccess.hidden = false;
    triggerBurst(36);
  });

  /* -------------------------------------------------------
     8. TOAST HELPER
     ------------------------------------------------------- */
  let toastTimer = null;
  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add("is-shown");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("is-shown");
    }, 2800);
  }
});
