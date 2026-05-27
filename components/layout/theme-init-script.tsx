export function ThemeInitScript() {
  return (
    <script
      dangerouslySetInnerHTML={{
        __html: `
try {
  var theme = window.localStorage.getItem("career-canvas-bg-theme");
  if (theme) document.documentElement.dataset.bgTheme = theme;
} catch (_) {}
        `.trim(),
      }}
    />
  );
}
