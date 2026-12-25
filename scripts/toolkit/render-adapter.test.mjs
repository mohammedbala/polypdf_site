import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { PDFDocument, StandardFonts } from "pdf-lib";
import { catalog } from "./manifest.mjs";
import { runTool } from "../../src/toolkit/engine.mjs";
import { nodeAdapter } from "./node-adapter.mjs";

// Every page has its own width and label, so a wrong page cannot pass.
async function drawing(label, pages) {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 1; i <= pages; i++)
    doc
      .addPage([200 + i * 10, 300])
      .drawText(`${label} sheet ${i}`, { x: 20, y: 200, size: 14, font });
  return new Uint8Array(await doc.save());
}
const five = await drawing("Long set", 5);
const one = await drawing("Single", 1);

test("a second open PDF does not change the page count of the first", async () => {
  const adapter = await nodeAdapter();
  try {
    assert.equal((await adapter.text(five, [0]))[0].text, "Long set sheet 1");
    assert.equal((await adapter.text(one, [0]))[0].text, "Single sheet 1");
    assert.deepEqual(await adapter.text(five, [3]), [
      { page: 4, text: "Long set sheet 4" },
    ]);
    assert.equal((await adapter.render(five, 4, { dpi: 72 })).widthPoints, 250);
  } finally {
    await adapter.dispose();
  }
});

test("a longer PDF opened later does not make missing pages valid", async () => {
  const adapter = await nodeAdapter();
  try {
    await adapter.text(one, [0]);
    await adapter.text(five, [0]);
    await assert.rejects(adapter.text(one, [3]), /Invalid page request/);
  } finally {
    await adapter.dispose();
  }
});

// In the browser each preview has its own adapter, but all of them share one
// PDF.js module. A preview can open its file while a tool is part way through.
for (const id of ["pdf-to-text", "pdf-to-png", "compare-pdf-text", "compress-pdf"])
  test(`${id} finishes when a preview opens another PDF during the run`, async () => {
    const tool = catalog.find((t) => t.id === id);
    const adapter = await nodeAdapter(),
      preview = await nodeAdapter();
    const openPreview = () => preview.render(one, 0, { dpi: 60 });
    // The browser interleaves these at any await. Do it at a fixed point:
    // after the tool has its document and before it reads the later pages.
    const during = {
      ...adapter,
      async text(bytes, indexes) {
        await adapter.text(bytes, indexes.slice(0, 1));
        await openPreview();
        return adapter.text(bytes, indexes);
      },
      async render(bytes, index, options) {
        const image = await adapter.render(bytes, index, options);
        if (index === 0) await openPreview();
        return image;
      },
    };
    try {
      const files = [{ name: "a.pdf", bytes: five }];
      if (id === "compare-pdf-text")
        files.push({ name: "b.pdf", bytes: await drawing("Long set", 6) });
      const result = await runTool(
        tool,
        files,
        id === "compress-pdf" ? { mode: "image", dpi: "72" } : {},
        during,
      );
      const text = new TextDecoder().decode(result.outputs[0].bytes);
      if (id === "pdf-to-text") assert.match(text, /Page 5 ---\nLong set sheet 5/);
      if (id === "pdf-to-png") assert.equal(result.outputs.length, 5);
      if (id === "compress-pdf") assert.equal(result.summary.outputFiles, 1);
      if (id === "compare-pdf-text")
        assert.match(text, /Long set sheet 6/);
    } finally {
      await adapter.dispose();
      await preview.dispose();
    }
  });

test("every pin and hosted runtime file matches the installed PDF.js", async () => {
  const base = "node_modules/pdfjs-dist/";
  const json = async (file) => JSON.parse(await fs.readFile(file, "utf8"));
  const { version } = await json(base + "package.json");
  assert.equal((await json("package.json")).dependencies["pdfjs-dist"], version);
  assert.equal(
    (await json("scripts/toolkit/package-lock.json")).packages["node_modules/pdfjs-dist"].version,
    version,
  );
  const pack = await fs.readFile("scripts/toolkit/package.mjs", "utf8");
  assert.equal(pack.match(/"pdfjs-dist": "([^"]+)"/)?.[1], version, "package.mjs");
  // A stale folder here would put the new worker in the previous version's folder.
  const prepare = await fs.readFile("scripts/toolkit/prepare.cjs", "utf8");
  assert.deepEqual(
    [...prepare.matchAll(/public\/pdf-runtime\/(\d[^/']*)/g)].map((m) => m[1]),
    [version],
    "prepare.cjs",
  );
  const browser = await fs.readFile("src/toolkit/browser-runtime.js", "utf8");
  // PDF.js refuses a worker from another version.
  assert.deepEqual(
    [...browser.matchAll(/\/pdf-runtime\/([^/]+)\//g)].map((m) => m[1]),
    [version, version],
  );
  const runtime = `public/pdf-runtime/${version}/`;
  assert.deepEqual(
    await fs.readFile(runtime + "pdf.worker.min.js"),
    await fs.readFile(base + "legacy/build/pdf.worker.min.mjs"),
  );
  for (const folder of ["standard_fonts", "cmaps", "wasm"]) {
    const names = (await fs.readdir(base + folder)).sort();
    assert.deepEqual((await fs.readdir(runtime + folder)).sort(), names);
    for (const name of names)
      assert.deepEqual(
        await fs.readFile(`${runtime}${folder}/${name}`),
        await fs.readFile(`${base}${folder}/${name}`),
        `${folder}/${name}`,
      );
  }
});
