import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");

const cssMatch = html.match(/<style>([\s\S]*?)<\/style>/);
if (!cssMatch) throw new Error("No CSS");
const css = cssMatch[1].trim() + "\n";

const bodyMatch = html.match(/<body>([\s\S]*?)<script>/);
if (!bodyMatch) throw new Error("No body");
let body = bodyMatch[1].trim();

const scriptMatch = html.match(
  /<script>\s*\(function \(\) \{[\s\S]*?"use strict";([\s\S]*?)\}\)\(\);\s*<\/script>/
);
if (!scriptMatch) throw new Error("No script");
const scriptBody = scriptMatch[1];

fs.mkdirSync(path.join(__dirname, "public"), { recursive: true });
fs.mkdirSync(path.join(__dirname, "src"), { recursive: true });

const mediaExt = new Set([".png", ".jpg", ".jpeg", ".mp4", ".mp3", ".webp", ".gif", ".svg"]);
for (const f of fs.readdirSync(__dirname)) {
  const ext = path.extname(f).toLowerCase();
  if (mediaExt.has(ext)) {
    fs.copyFileSync(path.join(__dirname, f), path.join(__dirname, "public", f));
    console.log("asset", f);
  }
}

function toJsx(h) {
  let s = h;
  s = s.replace(/\bclass=/g, "className=");
  s = s.replace(/\bfor=/g, "htmlFor=");
  s = s.replace(/\btabindex=/g, "tabIndex=");
  s = s.replace(/\bcrossorigin=/gi, "crossOrigin=");
  s = s.replace(/\bplaysinline=/gi, "playsInline=");
  s = s.replace(/\bautoplay=/gi, "autoPlay=");
  s = s.replace(/\smuted=""/g, " muted");
  s = s.replace(/\sloop=""/g, " loop");
  s = s.replace(/\splaysInline=""/g, " playsInline");
  s = s.replace(/\shidden=""/g, " hidden");
  s = s.replace(/\sdisabled=""/g, " disabled");
  s = s.replace(/\scontrols=""/g, " controls");
  s = s.replace(/\sstyle="([^"]*)"/g, (m, styleStr) => {
    const parts = styleStr
      .split(";")
      .map((p) => p.trim())
      .filter(Boolean);
    const obj = parts
      .map((p) => {
        const i = p.indexOf(":");
        if (i < 0) return null;
        let key = p.slice(0, i).trim();
        const val = p.slice(i + 1).trim();
        key = key.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
        if (/^-?\d+(\.\d+)?$/.test(val)) return `${key}: ${val}`;
        return `${key}: ${JSON.stringify(val)}`;
      })
      .filter(Boolean)
      .join(", ");
    return ` style={{${obj}}}`;
  });
  s = s.replace(/\bstroke-width=/g, "strokeWidth=");
  s = s.replace(/\bstroke-linecap=/g, "strokeLinecap=");
  s = s.replace(/\bstroke-linejoin=/g, "strokeLinejoin=");
  s = s.replace(/\bstroke-dasharray=/g, "strokeDasharray=");
  s = s.replace(/\bstroke-dashoffset=/g, "strokeDashoffset=");
  s = s.replace(/\bstroke-opacity=/g, "strokeOpacity=");
  s = s.replace(/\bfill-opacity=/g, "fillOpacity=");
  s = s.replace(/\bstop-color=/g, "stopColor=");
  s = s.replace(/\bstop-opacity=/g, "stopOpacity=");
  s = s.replace(/\bclip-path=/g, "clipPath=");
  s = s.replace(/\bfill-rule=/g, "fillRule=");
  s = s.replace(/\bclip-rule=/g, "clipRule=");
  s = s.replace(/\bxlink:href=/g, "xlinkHref=");
  // Self-close void-ish tags used in markup
  s = s.replace(/<(img)([^>]*?)>/gi, (m, t, a) => {
    if (a.trim().endsWith("/")) return m;
    return `<${t}${a} />`;
  });
  s = s.replace(
    /<(path|circle|ellipse|stop|rect|line|polyline|polygon)([^>]*?)><\/\1>/gi,
    "<$1$2 />"
  );
  // Fix double spaces before />
  s = s.replace(/\s+\/>/g, " />");
  return s;
}

const jsxBody = toJsx(body);

fs.writeFileSync(path.join(__dirname, "src", "styles.css"), css);

const experience = `import gsap from "gsap";

/**
 * Imperative experience engine (ported from Open Design index.html).
 * Preserves all scene interactions; attaches to the document after React mounts.
 * @returns {() => void} cleanup
 */
export function initExperience() {
  "use strict";
  window.gsap = gsap;
${scriptBody}
  return function cleanup() {
    try {
      document.querySelectorAll("video, audio").forEach((el) => {
        try {
          el.pause();
        } catch (_) {}
      });
    } catch (_) {}
  };
}
`;

fs.writeFileSync(path.join(__dirname, "src", "experience.js"), experience);

const indented = jsxBody
  .split("\n")
  .map((l) => (l.length ? "      " + l : ""))
  .join("\n");

const app = `import { useEffect } from "react";
import { initExperience } from "./experience";
import "./styles.css";

export default function App() {
  useEffect(() => {
    const cleanup = initExperience();
    return typeof cleanup === "function" ? cleanup : undefined;
  }, []);

  return (
    <>
${indented}
    </>
  );
}
`;

fs.writeFileSync(path.join(__dirname, "src", "App.jsx"), app);

console.log("CSS bytes", css.length);
console.log("JSX body lines", jsxBody.split("\n").length);
console.log("experience bytes", experience.length);
console.log("done");
