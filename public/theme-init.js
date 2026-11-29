let saved;
try {
  saved = localStorage.getItem("minidesk-theme");
} catch {}
const dark =
  saved === "dark" || (saved !== "light" && matchMedia("(prefers-color-scheme: dark)").matches);
document.documentElement.classList.toggle("dark", dark);
document.querySelector('meta[name="color-scheme"]').content = dark ? "dark" : "light";
