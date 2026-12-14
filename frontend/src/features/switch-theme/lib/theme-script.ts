export const THEME_STORAGE_KEY = "livebid-theme";
export const DEFAULT_THEME = "dark";

export const THEME_SCRIPT = `(function(){var r=document.documentElement;try{var s=JSON.parse(localStorage.getItem("${THEME_STORAGE_KEY}")||"null");var t=(s&&s.state&&s.state.theme)||"${DEFAULT_THEME}";var d=t==="dark"||(t==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);r.classList.toggle("dark",d);r.style.colorScheme=d?"dark":"light"}catch(e){r.classList.add("dark");r.style.colorScheme="dark"}})();`;
