export function ThemeScript() {
  const code = `(function(){try{var a={light:1,dark:1,colorido:1};var t=localStorage.getItem("aq-theme");if(!t||!a[t]){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";}document.documentElement.dataset.theme=t;}catch(e){document.documentElement.dataset.theme="light";}})();`;
  return <script dangerouslySetInnerHTML={{ __html: code }} />;
}
