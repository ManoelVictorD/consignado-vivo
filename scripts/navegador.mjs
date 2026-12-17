// navegador.mjs — localização do Chromium para os gates de UI
// (console A39, axe, regressão visual). Sem baixar navegador: usa
// CHROME_PATH, o cache do Playwright ou o Chrome do ambiente.
import { execSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { chromium } from "playwright-core";

export function encontrarChrome(explicito) {
  if (explicito && existsSync(explicito)) return explicito;
  if (process.env.CHROME_PATH && existsSync(process.env.CHROME_PATH)) {
    return process.env.CHROME_PATH;
  }
  const cache = join(homedir(), ".cache", "ms-playwright");
  try {
    for (const entry of readdirSync(cache)) {
      if (entry.startsWith("chromium_headless_shell-")) {
        const p = join(cache, entry, "chrome-headless-shell-linux64", "chrome-headless-shell");
        if (existsSync(p)) return p;
      }
      if (entry.startsWith("chromium-")) {
        const p = join(cache, entry, "chrome-linux", "chrome");
        if (existsSync(p)) return p;
      }
    }
  } catch {
    // cache ausente — cai para o Chrome do sistema
  }
  for (const name of ["google-chrome-stable", "google-chrome", "chromium", "chromium-browser"]) {
    try {
      const found = execSync(`command -v ${name}`, {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
      }).trim();
      if (found) return found;
    } catch {
      // próximo nome
    }
  }
  return null;
}

export async function abrirNavegador() {
  const executablePath = encontrarChrome(null);
  if (!executablePath) {
    console.error("ERRO: nenhum Chromium/Chrome encontrado (CHROME_PATH, cache do Playwright ou sistema).");
    process.exit(2);
  }
  return chromium.launch({
    executablePath,
    args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--no-sandbox", "--font-render-hinting=none", "--disable-lcd-text", "--force-device-scale-factor=1"],
  });
}
