// Compiles src/data/resume.tex into public/resume.pdf using LaTeX-on-HTTP, a free public
// LaTeX compiler (https://github.com/YtoTech/latex-on-http). No API key and no local LaTeX needed.
//
//   npm run resume   compile the resume on its own
//   npm run build    compiles the resume, then builds the site (this is what Vercel runs)
//
// If the .tex has a LaTeX error, the compiler log is printed and the build stops, so a broken
// resume is never published. If the service can't be reached, the last good public/resume.pdf
// is kept and the build carries on, so an outage never takes the site down.

import { readFile, writeFile, access } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const ROOT = new URL("../", import.meta.url);
const SOURCE = fileURLToPath(new URL("src/data/resume.tex", ROOT));
const OUTPUT = fileURLToPath(new URL("public/resume.pdf", ROOT));

const API = process.env.LATEX_API_URL || "https://latex.ytotech.com/builds/sync"; // a self-hosted instance can replace it
const COMPILER = "pdflatex";
const TIMEOUT_MS = 90_000;
const ATTEMPTS = 2; // one retry for a passing network hiccup

const say = (msg) => console.log(`[resume] ${msg}`);

class LatexError extends Error {} // the .tex itself is wrong: stop the build

async function compile(tex) {
  const response = await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ compiler: COMPILER, resources: [{ main: true, content: tex }] }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  const type = response.headers.get("content-type") || "";

  if (response.ok && type.includes("application/pdf")) {
    return Buffer.from(await response.arrayBuffer());
  }

  const body = await response.text();
  let details = body;
  try {
    const json = JSON.parse(body);
    details = [json.error, json.logs].filter(Boolean).join("\n\n") || body;
  } catch {} // not JSON; keep the text

  // A 4xx answer means the service compiled our file and LaTeX refused it.
  if (response.status >= 400 && response.status < 500 && response.status !== 429) {
    throw new LatexError(`LaTeX could not compile resume.tex (HTTP ${response.status}):\n${details.slice(-4000)}`);
  }
  throw new Error(`the compile service answered HTTP ${response.status}`);
}

async function main() {
  const tex = await readFile(SOURCE, "utf8");
  say(`compiling src/data/resume.tex with ${COMPILER} via ${new URL(API).host}`);

  let lastError;
  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    try {
      const pdf = await compile(tex);
      if (pdf.subarray(0, 5).toString() !== "%PDF-") throw new Error("the service returned something that isn't a PDF");
      await writeFile(OUTPUT, pdf);
      say(`wrote public/resume.pdf (${Math.round(pdf.length / 1024)} KB)`);
      return;
    } catch (error) {
      if (error instanceof LatexError) throw error;
      lastError = error;
      if (attempt < ATTEMPTS) say(`attempt ${attempt} failed (${error.message}); retrying`);
    }
  }

  // The service is unreachable: fall back to the last good PDF if there is one.
  const haveOldPdf = await access(OUTPUT).then(() => true, () => false);
  if (haveOldPdf) {
    say(`could not reach the compile service (${lastError.message}).`);
    say("keeping the existing public/resume.pdf and continuing the build.");
    return;
  }
  throw new Error(`could not reach the compile service and there is no existing public/resume.pdf to fall back on (${lastError.message})`);
}

main().catch((error) => {
  console.error(`[resume] ${error.message}`);
  process.exit(1);
});
