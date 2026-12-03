// Lets the Prompify builder show a picture of this app in the project list; inert elsewhere.
import './prompify-preview';
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import "./theme.css";
import App from "./App.tsx";
import { THEME_MODE } from "./prompify-settings";
import { defaultTitle } from "./components/atomic-crm/root/defaultConfiguration";

document.title = defaultTitle;

// First visit: start in the style's mode (the header's light / dark switch stores the choice here).
const THEME_KEY = "RaStoreCRM.theme";
try {
  if (!localStorage.getItem(THEME_KEY)) localStorage.setItem(THEME_KEY, JSON.stringify(THEME_MODE));
} catch {
  // storage unavailable: the app falls back to the system setting
}

// After a new deploy, the service worker may replace its pre-cache while
// the page still holds old chunk references. A reload picks up the new
// HTML + new SW cache. A sessionStorage guard prevents infinite loops.
// See https://vite.dev/guide/build.html#load-error-handling
window.addEventListener("vite:preloadError", () => {
  const key = "chunk-reload";
  if (!sessionStorage.getItem(key)) {
    sessionStorage.setItem(key, "1");
    window.location.reload();
  }
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
