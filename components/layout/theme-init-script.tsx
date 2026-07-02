export function ThemeInitScript() {
  return (
    <script
      dangerouslySetInnerHTML={{
        __html: `
try {
  var t = window.localStorage.getItem("career-canvas-bg-theme");
  if (t) document.documentElement.dataset.bgTheme = t;
  var m = window.localStorage.getItem("career-canvas-color-mode");
  var dark = m === "dark" || (m !== "light" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
} catch (_) {}
        `.trim(),
      }}
    />
  );
}
