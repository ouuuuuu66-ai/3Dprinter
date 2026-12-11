import { readFile, writeFile } from "node:fs/promises";
const html = await readFile(
  new URL("../dist/index.html", import.meta.url),
  "utf8",
);
const scriptPath = html.match(/<script[^>]*src="([^"]+)"[^>]*><\/script>/)?.[1];
const cssPath = html.match(/<link[^>]*href="([^"]+\.css)"[^>]*>/)?.[1];
if (!scriptPath || !cssPath) throw new Error("Missing Vite assets");
const js = await readFile(
  new URL("../dist/" + scriptPath.replace(/^\.\//, ""), import.meta.url),
  "utf8",
);
const css = await readFile(
  new URL("../dist/" + cssPath.replace(/^\.\//, ""), import.meta.url),
  "utf8",
);
const offline = html
  .replace(
    /<script[^>]*src="[^"]+"[^>]*><\/script>/,
    () =>
      `<script type="module">${js.replace(/<\/script/gi, "<\\/script")}</script>`,
  )
  .replace(/<link[^>]*href="[^"]+\.css"[^>]*>/, () => `<style>${css}</style>`);
await writeFile(new URL("../开始体验.html", import.meta.url), offline);
console.log("Offline prototype: 开始体验.html");
