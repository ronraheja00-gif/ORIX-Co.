/* Runs before the page paints, so a visitor who chose dark mode never sees a white flash. */
try {
  if (localStorage.getItem("orix-theme") === "dark") document.documentElement.dataset.theme = "dark";
} catch (e) { /* storage blocked: stay light */ }
