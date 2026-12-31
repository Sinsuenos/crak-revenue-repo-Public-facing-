import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { offers } from "../data/offers.ts";

const outputPath = resolve(dirname(fileURLToPath(import.meta.url)), "../public/data/offers.json");

if (!Array.isArray(offers) || offers.length === 0) {
  throw new Error("The offers catalog is empty or invalid.");
}

const required = ["slug", "title", "category", "description", "affiliateUrl", "countries", "caption", "captionEs"];
const seen = new Set();

for (const [index, offer] of offers.entries()) {
  for (const field of required) {
    if (!(field in offer)) throw new Error(`Offer ${index + 1} is missing required field: ${field}`);
  }
  if (typeof offer.slug !== "string" || !offer.slug.trim()) throw new Error(`Offer ${index + 1} has an invalid slug.`);
  if (seen.has(offer.slug)) throw new Error(`Duplicate offer slug: ${offer.slug}`);
  seen.add(offer.slug);
  if (typeof offer.affiliateUrl !== "string" || !/^https:\/\//i.test(offer.affiliateUrl)) {
    throw new Error(`Offer ${offer.slug} has an invalid affiliate URL.`);
  }
  if (!Array.isArray(offer.countries)) throw new Error(`Offer ${offer.slug} countries must be an array.`);
}

await mkdir(dirname(outputPath), { recursive: true });
await writeFile(outputPath, JSON.stringify({ version: 1, generatedAt: new Date().toISOString(), offers }, null, 2) + "\n");
console.log(`Exported ${offers.length} validated offers to public/data/offers.json`);
