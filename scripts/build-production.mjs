import { copyFile, mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const project = fileURLToPath(new URL("../", import.meta.url));
const outputArg = process.argv[2];
if (!outputArg) throw new Error("Uso: node scripts/build-production.mjs <carpeta nueva>");

const output = resolve(outputArg);
const demo = "https://estudioideamos.github.io/marcelomalventano-demo/";
const domain = "https://marcelomalventano.com.ar/";
const routes = ["", "tratamientos/", "litiasis-renal/", "prostata/", "mi-carrera/", "consulta-online/", "contacto/"];
const rootFiles = (await readdir(project)).filter(name => /\.(?:css|js)$/.test(name));
const assets = new Set(["lenis-LICENSE.txt", "roboto-OFL.txt", "poppins-OFL.txt", "oswald-OFL.txt"]);
const documents = new Map();

for (const relative of [...rootFiles, ...routes.map(route => route + "index.html")]) {
  const contents = await readFile(join(project, relative), "utf8");
  documents.set(relative, contents);
  for (const match of contents.matchAll(/assets\/([\w.-]+\.[a-z0-9]+)/gi)) assets.add(match[1]);
}

// A new folder prevents stale files from an older export from going into production.
await mkdir(output);
for (const [relative, source] of documents) {
  const destination = join(output, relative);
  await mkdir(dirname(destination), { recursive: true });
  if (!relative.endsWith("index.html")) {
    await writeFile(destination, source);
    continue;
  }

  const canonical = new URL(relative.slice(0, -"index.html".length), domain).href;
  const html = source
    .replace(/  <meta name="robots" content="noindex">\r?\n/, "")
    .replaceAll(demo, domain)
    .replace(/href="((?:(?:\.{1,2}|[\w-]+)\/)*)index\.html(?=["#?])/g, (_, directory) => `href="${directory || "./"}`)
    .replace("</head>", `  <link rel="canonical" href="${canonical}">\n</head>`);
  await writeFile(destination, html);
}

await mkdir(join(output, "assets"));
for (const name of assets) await copyFile(join(project, "assets", name), join(output, "assets", name));

const urls = routes.map(route => `  <url><loc>${new URL(route, domain).href}</loc></url>`).join("\n");
await writeFile(join(output, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
await writeFile(join(output, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${domain}sitemap.xml\n`);
console.log(`Exportadas ${routes.length} páginas y ${assets.size} recursos en ${output}`);
