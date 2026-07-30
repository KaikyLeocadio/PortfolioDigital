(function () {
  "use strict";

  var storageKey = "kaiky-portfolio-theme";
  var theme = "light";

  try {
    var saved = window.localStorage.getItem(storageKey);
    var prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    theme = saved === "light" || saved === "dark" ? saved : (prefersDark ? "dark" : "light");
  } catch (error) {
    theme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  document.documentElement.setAttribute("data-theme", theme);
})();
