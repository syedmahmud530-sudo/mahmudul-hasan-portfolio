try {
  const savedTheme = window.localStorage.getItem("site-theme");
  if (savedTheme === "dark" || savedTheme === "light") {
    document.documentElement.dataset.theme = savedTheme;
  }
} catch (error) {
  console.warn("Theme preference could not be loaded from local storage:", error);
}
