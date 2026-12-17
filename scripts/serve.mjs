// Servidor estático mínimo para o console-check (A39) — sem dependência.
// Uso: node scripts/serve.mjs [porta] — serve o diretório do projeto em
// 127.0.0.1, com Content-Type correto e sem logar nada no console do navegador.
//
// Trava anti-DNS-rebinding (A52/A55): mesmo em loopback, site externo que
// resolve para 127.0.0.1 não pode ler o projeto — Host precisa ser
// loopback (com a porta do servidor, se presente) e Origin, quando
// presente, precisa ser loopback. Confinamento de caminho com separador:
// diretório irmão com o mesmo prefixo (consignado-vivo-qualquer) NÃO passa.
import { createReadStream, existsSync, realpathSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(join(new URL(".", import.meta.url).pathname, ".."));
const port = Number(process.argv[2] ?? 4173);

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".csv": "text/csv; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
};

const HOSTS_LOOPBACK = new Set(["127.0.0.1", "localhost", "[::1]", "::1"]);

export function hostPermitido(host, portaServidor) {
  if (!host) return false;
  const m = /^(\[[^\]]+\]|[^:]+)(?::(\d+))?$/.exec(host.trim().toLowerCase());
  if (!m || !HOSTS_LOOPBACK.has(m[1])) return false;
  return m[2] === undefined || Number(m[2]) === portaServidor;
}

export function originPermitida(origin, portaServidor) {
  if (origin === undefined) return true; // navegação direta não manda Origin
  try {
    const url = new URL(origin);
    return (
      (url.protocol === "http:" || url.protocol === "https:") &&
      hostPermitido(url.host, portaServidor)
    );
  } catch {
    return false;
  }
}

export function caminhoConfinado(raiz, pathname) {
  const path = normalize(join(raiz, decodeURIComponent(pathname)));
  // Separador obrigatório: prefixo puro aceitaria diretório irmão.
  if (path !== raiz && !path.startsWith(raiz + sep)) return null;
  return path;
}

// Confinamento real: symlink dentro da raiz apontando para fora nao e
// servido, e dotfile (.git etc.) nunca sai — so .well-known e publico
// (auditoria quintupla 17/12, melhoria 2.3).
export function caminhoRealConfinado(raiz, pathname) {
  const lexical = caminhoConfinado(raiz, pathname);
  if (lexical === null) return null;
  const rel = lexical.slice(raiz.length).split(sep).filter(Boolean);
  if (rel.some((parte) => parte.startsWith(".") && parte !== ".well-known")) return null;
  let real;
  let raizReal;
  try {
    real = realpathSync(lexical);
    raizReal = realpathSync(raiz);
  } catch {
    return null;
  }
  if (real !== raizReal && !real.startsWith(raizReal + sep)) return null;
  return real;
}

export function criarServidor(raiz = root, portaServidor = port) {
  return createServer((req, res) => {
    try {
      if (!hostPermitido(req.headers.host, portaServidor) ||
          !originPermitida(req.headers.origin, portaServidor)) {
        res.writeHead(403);
        res.end("forbidden");
        return;
      }
      const url = new URL(req.url ?? "/", "http://127.0.0.1");
      let path = caminhoConfinado(raiz, url.pathname);
      if (path === null) {
        res.writeHead(400);
        res.end("bad request");
        return;
      }
      if (existsSync(path) && statSync(path).isDirectory()) path = join(path, "index.html");
      path = caminhoRealConfinado(raiz, "/" + path.slice(raiz.length).split(sep).filter(Boolean).join("/"));
      if (path === null) {
        res.writeHead(404);
        res.end("not found");
        return;
      }
      if (!existsSync(path)) {
        res.writeHead(404);
        res.end("not found");
        return;
      }
      res.writeHead(200, { "Content-Type": TYPES[extname(path)] ?? "application/octet-stream" });
      createReadStream(path).pipe(res);
    } catch {
      res.writeHead(500);
      res.end("error");
    }
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  criarServidor().listen(port, "127.0.0.1", () => {
    console.log(`servindo ${root} em http://127.0.0.1:${port}/`);
  });
}
