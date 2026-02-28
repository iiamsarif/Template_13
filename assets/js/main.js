(() => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const progressBar = document.getElementById("progressBar");
  const cursorGlow = document.getElementById("cursorGlow");
  const heroTilt = document.getElementById("heroTilt");
  const heroGrid = document.querySelector(".hero-grid");
  const heroRows = Array.from(document.querySelectorAll(".hero-row"));
  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const isMobile = window.matchMedia("(max-width: 768px)").matches;
  const toTop = document.getElementById("toTop");

  if (!prefersReducedMotion && window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);

    const enterFrom = isMobile ? { rotateX: 24, scale: 0.95, y: 18 } : { rotateX: 80, scale: 0.8, y: 36 };
    gsap.set(".section-enter", { opacity: 0, ...enterFrom, transformOrigin: "50% 100%" });
    gsap.utils.toArray(".section-enter").forEach((section) => {
      gsap.to(section, {
        opacity: 1,
        rotateX: 0,
        scale: 1,
        y: 0,
        duration: isMobile ? 0.8 : 1.15,
        ease: "power3.out",
        scrollTrigger: {
          trigger: section,
          start: "top 84%",
          once: true
        }
      });
    });

    gsap.to(".moving-text", {
      xPercent: -35,
      ease: "none",
      scrollTrigger: {
        trigger: "#kinetic-type",
        start: "top bottom",
        end: "bottom top",
        scrub: true
      }
    });

    gsap.to(".video-wrap video", {
      scale: 1.14,
      scrollTrigger: {
        trigger: "#showcase-video",
        start: "top bottom",
        end: "bottom top",
        scrub: true
      }
    });

    gsap.from(".case-content", {
      z: -220,
      opacity: 0,
      duration: 1.1,
      ease: "power2.out",
      scrollTrigger: {
        trigger: "#case-study",
        start: "top 78%"
      }
    });

    gsap.utils.toArray(".process-step").forEach((step, i) => {
      gsap.from(step, {
        z: -240 + i * 35,
        y: 30,
        opacity: 0,
        duration: 0.9,
        ease: "power2.out",
        scrollTrigger: {
          trigger: step,
          start: "top 86%"
        }
      });
    });

    gsap.to(".cube.c1", { y: -28, rotateY: 160, duration: 5.5, repeat: -1, yoyo: true, ease: "sine.inOut" });
    gsap.to(".cube.c2", { y: 24, rotateX: 120, duration: 6.5, repeat: -1, yoyo: true, ease: "sine.inOut" });
    gsap.to(".cube.c3", { y: -20, rotateZ: 180, duration: 5.8, repeat: -1, yoyo: true, ease: "sine.inOut" });
    gsap.to(".wire-sphere", { rotate: 360, duration: 20, repeat: -1, ease: "none" });

  } else {
    document.querySelectorAll(".section-enter").forEach((section) => {
      section.style.opacity = "1";
      section.style.transform = "none";
    });
  }

  let currentX = window.innerWidth / 2;
  let currentY = window.innerHeight / 2;
  let targetX = currentX;
  let targetY = currentY;

  if (cursorGlow && !prefersReducedMotion) {
    window.addEventListener("mousemove", (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
    }, { passive: true });

    const animateCursor = () => {
      currentX += (targetX - currentX) * 0.17;
      currentY += (targetY - currentY) * 0.17;
      cursorGlow.style.left = `${currentX}px`;
      cursorGlow.style.top = `${currentY}px`;
      requestAnimationFrame(animateCursor);
    };
    requestAnimationFrame(animateCursor);
  }

  if (heroTilt && !prefersReducedMotion) {
    window.addEventListener("mousemove", (e) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 10;
      const y = (e.clientY / window.innerHeight - 0.5) * -10;
      heroTilt.style.transform = `rotateY(${x}deg) rotateX(${y}deg) translateZ(15px)`;
    }, { passive: true });
  }

  if (canHover) {
    document.querySelectorAll(".work-item").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        if (prefersReducedMotion) return;
        const rect = card.getBoundingClientRect();
        const relX = (e.clientX - rect.left) / rect.width - 0.5;
        const relY = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateY(${relX * 14}deg) rotateX(${relY * -14}deg)`;
      });
      card.addEventListener("mouseleave", () => {
        card.style.transform = "perspective(900px) rotateY(0deg) rotateX(0deg)";
      });
    });
  }

  let lastY = window.scrollY;
  let lastT = performance.now();
  let ticking = false;
  let hoverMultiplier = 1;
  const rowDurations = heroRows.map((row) => {
    const raw = getComputedStyle(row).getPropertyValue("--duration").trim().replace("s", "");
    return Number(raw) || 48;
  });

  const updateOnScroll = () => {
    const scrollTop = window.scrollY;
    const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;
    if (progressBar) progressBar.style.width = `${progress}%`;

    const now = performance.now();
    const deltaY = Math.abs(scrollTop - lastY);
    const deltaT = Math.max(16, now - lastT);
    const velocity = deltaY / deltaT;
    const factor = Math.min(1.7, 1 + velocity * 0.08);

    heroRows.forEach((row, i) => {
      row.style.animationDuration = `${(rowDurations[i] * hoverMultiplier) / factor}s`;
    });

    lastY = scrollTop;
    lastT = now;
    ticking = false;
  };

  window.addEventListener("scroll", () => {
    if (!ticking) {
      requestAnimationFrame(updateOnScroll);
      ticking = true;
    }
  }, { passive: true });

  if (heroGrid && canHover) {
    heroGrid.addEventListener("mouseenter", () => {
      hoverMultiplier = 1.45;
      updateOnScroll();
    });
    heroGrid.addEventListener("mouseleave", () => {
      hoverMultiplier = 1;
      updateOnScroll();
    });
  }

  updateOnScroll();

  const slides = Array.from(document.querySelectorAll(".t-slide"));
  if (slides.length > 1) {
    let idx = 0;
    setInterval(() => {
      slides[idx].classList.remove("is-active");
      idx = (idx + 1) % slides.length;
      slides[idx].classList.add("is-active");
    }, 3800);
  }

  if (toTop) {
    toTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
})();
