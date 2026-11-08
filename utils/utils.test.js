// Run: node utils/utils.test.js
const assert = require("node:assert");
const { PDFDocument } = require("@cantoo/pdf-lib");
const { prependFirstPage } = require("./utils");

(async () => {
  const stub = await PDFDocument.create();
  stub.addPage();
  stub.addPage();
  const statement = Buffer.from(await stub.save());

  const merged = await prependFirstPage(statement);
  const mergedPages = (await PDFDocument.load(merged)).getPageCount();

  const fs = require("node:fs/promises");
  const firstPage = await fs
    .readFile(require("node:path").join(__dirname, "..", "data", "firstpage.pdf"))
    .catch(() => null);

  if (firstPage) {
    const n = (await PDFDocument.load(firstPage, { ignoreEncryption: true })).getPageCount();
    assert.equal(mergedPages, n + 2, "merged = firstpage pages + statement pages");
    console.log(`ok: ${n} + 2 = ${mergedPages} pages`);
  } else {
    assert.equal(mergedPages, 2, "no firstpage.pdf -> statement untouched");
    console.log("ok: no firstpage.pdf, statement passed through");
  }
})();
