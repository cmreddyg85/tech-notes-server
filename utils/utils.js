const path = require("node:path");
const fs = require("node:fs/promises");
const { PDFDocument } = require("@cantoo/pdf-lib");

const FIRST_PAGE_PATH = path.join(__dirname, "..", "data", "firstpage.pdf");

// Prepend data/firstpage.pdf to a generated statement when that file exists.
async function prependFirstPage(statementBuffer) {
  const firstPageBuffer = await fs.readFile(FIRST_PAGE_PATH).catch(() => null);

  if (!firstPageBuffer) {
    return statementBuffer;
  }

  const merged = await PDFDocument.create();

  for (const buffer of [firstPageBuffer, statementBuffer]) {
    const doc = await PDFDocument.load(buffer, { ignoreEncryption: true });
    const pages = await merged.copyPages(doc, doc.getPageIndices());
    pages.forEach((page) => merged.addPage(page));
  }

  return Buffer.from(await merged.save());
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sleep(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}
module.exports = {
  escapeHtml,
  sleep,
  prependFirstPage,
};
