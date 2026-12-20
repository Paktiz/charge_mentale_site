#!/usr/bin/env node
// Préprod (20/12/2026, demande de Charles) : GitHub Pages ne sert que main, donc une branche se regarde dans une page
// privée de Claude (artifact), publiée depuis le dossier que ce script prépare. Copie du site français de la branche,
// avec trois changements : rien ne part vers l'étude, n8n, le relais d'intentions ni Google Analytics ; un bandeau
// « Préprod » avec un exemple de résultat (Léa et Tom) à charger ; window.PREPROD vrai, pour les emplacements à montrer
// seulement en préprod. Le dossier n'est pas versionné.
//
//   node tools/preprod.mjs [dossier]       (par défaut /tmp/quiypense-preprod)
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SORTIE = path.resolve(process.argv[2] || "/tmp/quiypense-preprod");
const branche = (() => { try { return execSync("git rev-parse --abbrev-ref HEAD", { cwd: RACINE }).toString().trim(); } catch (e) { return "?"; } })();
const FICHIERS = ["catalogue.js", "reperes.js", "langue.js", "favicon.ico", "img/favicon.svg", "img/icon-96.png", "img/icon-180.png", "img/presse/marie-claire.png",
  ...fs.readdirSync(path.join(RACINE, "fonts")).map(f => "fonts/" + f)];
// Exemple : deux enfants, 35 h et 39 h de travail payé, Léa porte 55 % du temps et 71 % de la charge mentale.
const EXEMPLE = "#8~L%C3%A9a~Tom~2~3~55b5a5f5bka55fa5b5a5af55k5ba55b5a5f5bka55fa5b5a5af55k~~~0~fh~~~35_39~";

fs.rmSync(SORTIE, { recursive: true, force: true });
for (const f of FICHIERS) { fs.mkdirSync(path.dirname(path.join(SORTIE, f)), { recursive: true }); fs.copyFileSync(path.join(RACINE, f), path.join(SORTIE, f)); }

let s = fs.readFileSync(path.join(RACINE, "index.html"), "utf8");
const remplacer = (re, par, attendu) => { const n = (s.match(re) || []).length; if (attendu && n === 0) throw new Error("introuvable : " + re); s = s.replace(re, par); };
remplacer(/https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec/g, "data:,", true);   // étude
remplacer(/https:\/\/charlusminus\.app\.n8n\.cloud\/webhook\/[A-Za-z0-9_-]+/g, "data:,", true);   // tests d'intérêt
remplacer(/const INTENTIONS_URL = "[^"]*"/, 'const INTENTIONS_URL = ""', true);
remplacer(/https:\/\/www\.googletagmanager\.com\/gtag\/js\?id=[A-Z0-9-]+/g, "data:,", true);
remplacer(/(src|href)="\/(langue\.js|img\/|favicon\.ico)/g, '$1="$2');
remplacer(/<title>[^<]*<\/title>/, `<title>Préprod Qui y pense ?</title>\n<meta name="claude:search" content="Préproduction privée du site Qui y pense ?, test de répartition des tâches et de la charge mentale dans le couple. On y essaie une branche avant sa mise en ligne, avec un exemple de résultat à charger. Rien n'est envoyé à l'étude.">\n<meta name="robots" content="noindex">`, true);
remplacer(/<head>/, `<head>\n<script>window.PREPROD = true;</script>`, true);
const bandeau = `<div style="position:sticky;top:0;z-index:50;display:flex;flex-wrap:wrap;gap:.4rem 1rem;align-items:center;justify-content:center;padding:.45rem 1rem;background:#2B2420;color:#fff;font:500 14px/1.3 system-ui,sans-serif">`
  + `<span>Préprod, branche ${branche.replace(/[<&"]/g, "")}. Rien n'est envoyé à l'étude.</span>`
  + `<button type="button" onclick="location.hash='${EXEMPLE}';location.reload()" style="font:inherit;color:#2B2420;background:#fff;border:0;border-radius:999px;padding:.35rem .8rem;cursor:pointer">Charger l'exemple Léa et Tom</button></div>`;
remplacer(/<body([^>]*)>/, `<body$1>\n${bandeau}`, true);
fs.writeFileSync(path.join(SORTIE, "index.html"), s);
// Page « Je n'ose pas en parler » (20/12/2026), pour la voir depuis l'accueil et le résultat : chemins rendus relatifs,
// sans mesure. Ses liens vers les articles ne mènent nulle part dans la préprod.
{ let p = fs.readFileSync(path.join(RACINE, "en-parler/index.html"), "utf8");
  p = p.replace(/<script src="\/mesure\.js[^"]*" defer><\/script>/, "").replace(/(src|href)="\/(fonts|blog\/blog\.css|img\/|favicon\.ico)/g, '$1="../$2');
  fs.mkdirSync(path.join(SORTIE, "en-parler"), { recursive: true }); fs.writeFileSync(path.join(SORTIE, "en-parler/index.html"), p);
  fs.mkdirSync(path.join(SORTIE, "blog"), { recursive: true }); fs.copyFileSync(path.join(RACINE, "blog/blog.css"), path.join(SORTIE, "blog/blog.css")); }
console.log(`Préprod prête dans ${SORTIE} (branche ${branche}, ${FICHIERS.length + 3} fichiers).`);
