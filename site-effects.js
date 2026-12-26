(function () {
  const root = document.documentElement;
  root.classList.add("site-loading");

  function startTypewriter(reducedMotion) {
    const target = document.querySelector("[data-typewriter]");
    if (!target) return;

    const text = target.dataset.typewriter;
    if (reducedMotion) {
      target.textContent = text;
      return;
    }

    target.textContent = "";
    let index = 0;

    function typeNextCharacter() {
      index += 1;
      target.textContent = text.slice(0, index);
      if (index < text.length) {
        window.setTimeout(typeNextCharacter, 70);
      }
    }

    window.setTimeout(typeNextCharacter, 180);
  }

  function initialize() {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const loader = document.getElementById("siteLoader");
    const percentage = document.getElementById("siteLoaderPercentage");
    const progressBar = document.getElementById("siteLoaderBar");

    const items = Array.from(document.querySelectorAll(".scroll-item"));
    const alternatingGroups = new Map();
    const alternatingSelector = ".project-card, .case-study, .signal, .item, .gallery-view, .links-list li";

    items.forEach(item => {
      if (item.hasAttribute("data-reveal")) return;

      if (item.matches(alternatingSelector)) {
        const parent = item.parentElement;
        const groupIndex = alternatingGroups.get(parent) || 0;
        item.dataset.reveal = groupIndex % 2 === 0 ? "left" : "right";
        alternatingGroups.set(parent, groupIndex + 1);
      } else if (item.matches("footer, .contact-form, .order")) {
        item.dataset.reveal = "down";
      } else if (item.matches(".hero-visual, .image-slot, .image-slot2, .image-slot3, .profile-visual, .product-stage, .gallery-grid")) {
        item.dataset.reveal = "right";
      } else {
        item.dataset.reveal = "up";
      }
    });

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          entry.target.classList.toggle("show", entry.isIntersecting);
        });
      }, { threshold: 0.08 });

      items.forEach(item => observer.observe(item));
    } else {
      items.forEach(item => item.classList.add("show"));
    }

    const finishLoading = () => {
      if (!loader) {
        startTypewriter(reducedMotion);
        root.classList.remove("site-loading");
        return;
      }

      const images = Array.from(document.images).filter(image => image.getAttribute("src"));
      images.forEach(image => {
        if (image.loading === "lazy") image.loading = "eager";
      });
      const tasks = images.map(image => new Promise(resolve => {
        if (image.complete) {
          resolve();
          return;
        }
        image.addEventListener("load", resolve, { once: true });
        image.addEventListener("error", resolve, { once: true });
      }));

      tasks.push(document.fonts ? document.fonts.ready : Promise.resolve());
      tasks.push(new Promise(resolve => {
        if (document.readyState === "complete") {
          resolve();
        } else {
          window.addEventListener("load", resolve, { once: true });
        }
      }));

      const total = tasks.length;
      let completed = 0;
      const startedAt = performance.now();
      const updateProgress = () => {
        completed += 1;
        const value = Math.min(100, Math.round((completed / total) * 100));
        loader.setAttribute("aria-valuenow", String(value));
        percentage.textContent = value + "%";
        progressBar.style.width = value + "%";
      };

      Promise.all(tasks.map(task => Promise.resolve(task).then(updateProgress, updateProgress))).then(() => {
        const minimumDisplayTime = reducedMotion ? 0 : 450;
        const remainingTime = Math.max(0, minimumDisplayTime - (performance.now() - startedAt));
        window.setTimeout(() => {
          startTypewriter(reducedMotion);
          root.classList.remove("site-loading");
          loader.setAttribute("aria-hidden", "true");
        }, remainingTime);
      });
    };

    finishLoading();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialize, { once: true });
  } else {
    initialize();
  }
})();
