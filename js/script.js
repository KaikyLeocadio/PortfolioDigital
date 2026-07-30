(function () {
  "use strict";

  var root = document.documentElement;
  var storageKey = "kaiky-portfolio-theme";
  var themeButton = document.querySelector("[data-theme-toggle]");
  var menuButton = document.querySelector("[data-menu-toggle]");
  var navigation = document.querySelector("[data-navigation]");
  var mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

  function setTheme(theme, persist) {
    var isDark = theme === "dark";
    root.setAttribute("data-theme", isDark ? "dark" : "light");

    if (themeButton) {
      themeButton.setAttribute("aria-pressed", String(isDark));
      themeButton.setAttribute(
        "aria-label",
        isDark ? themeButton.dataset.lightLabel : themeButton.dataset.darkLabel
      );
      themeButton.setAttribute(
        "title",
        isDark ? themeButton.dataset.lightLabel : themeButton.dataset.darkLabel
      );
    }

    if (persist) {
      try {
        window.localStorage.setItem(storageKey, isDark ? "dark" : "light");
      } catch (error) {
        // The selected theme remains active for the current session.
      }
    }
  }

  function hasSavedTheme() {
    try {
      var saved = window.localStorage.getItem(storageKey);
      return saved === "light" || saved === "dark";
    } catch (error) {
      return false;
    }
  }

  setTheme(root.getAttribute("data-theme") || "light", false);
  window.requestAnimationFrame(function () {
    root.classList.add("theme-ready");
  });

  if (themeButton) {
    themeButton.addEventListener("click", function () {
      var nextTheme = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      setTheme(nextTheme, true);
    });
  }

  function handleSystemTheme(event) {
    if (!hasSavedTheme()) {
      setTheme(event.matches ? "dark" : "light", false);
    }
  }

  if (typeof mediaQuery.addEventListener === "function") {
    mediaQuery.addEventListener("change", handleSystemTheme);
  }

  function closeMenu(returnFocus) {
    if (!menuButton || !navigation) return;
    navigation.dataset.open = "false";
    menuButton.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
    if (returnFocus) menuButton.focus();
  }

  if (menuButton && navigation) {
    menuButton.addEventListener("click", function () {
      var isOpen = navigation.dataset.open === "true";
      navigation.dataset.open = String(!isOpen);
      menuButton.setAttribute("aria-expanded", String(!isOpen));
      document.body.style.overflow = isOpen ? "" : "hidden";
    });

    navigation.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeMenu(false);
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth >= 1024) closeMenu(false);
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && navigation && navigation.dataset.open === "true") {
      closeMenu(true);
    }
  });

  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav-link[href^='#']"));
  var observedSections = navLinks
    .map(function (link) {
      return document.querySelector(link.getAttribute("href"));
    })
    .filter(Boolean);

  if ("IntersectionObserver" in window && observedSections.length) {
    var sectionObserver = new IntersectionObserver(
      function (entries) {
        var visible = entries
          .filter(function (entry) {
            return entry.isIntersecting;
          })
          .sort(function (a, b) {
            return b.intersectionRatio - a.intersectionRatio;
          })[0];

        if (!visible) return;

        navLinks.forEach(function (link) {
          var isCurrent = link.getAttribute("href") === "#" + visible.target.id;
          if (isCurrent) {
            link.setAttribute("aria-current", "true");
          } else {
            link.removeAttribute("aria-current");
          }
        });
      },
      { rootMargin: "-18% 0px -65% 0px", threshold: [0.05, 0.2, 0.5] }
    );

    observedSections.forEach(function (section) {
      sectionObserver.observe(section);
    });
  }

  var imageDialog = document.querySelector("[data-image-dialog]");
  var dialogImage = imageDialog && imageDialog.querySelector("[data-dialog-image]");
  var dialogCaption = imageDialog && imageDialog.querySelector("[data-dialog-caption]");
  var dialogClose = imageDialog && imageDialog.querySelector("[data-dialog-close]");

  function closeDialog() {
    if (imageDialog && imageDialog.open) imageDialog.close();
  }

  document.querySelectorAll("[data-gallery-src]").forEach(function (button) {
    button.addEventListener("click", function () {
      if (!imageDialog || !dialogImage || !dialogCaption) return;
      dialogImage.src = button.dataset.gallerySrc;
      dialogImage.alt = button.dataset.galleryAlt || "";
      dialogCaption.textContent = button.dataset.galleryCaption || "";
      imageDialog.showModal();
    });
  });

  if (dialogClose) {
    dialogClose.addEventListener("click", closeDialog);
  }

  if (imageDialog) {
    imageDialog.addEventListener("click", function (event) {
      if (event.target === imageDialog) closeDialog();
    });
  }

  var revealTargets = document.querySelectorAll("[data-reveal]");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!reduceMotion && "IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );

    revealTargets.forEach(function (target) {
      revealObserver.observe(target);
    });
  } else {
    revealTargets.forEach(function (target) {
      target.classList.add("is-visible");
    });
  }
})();
