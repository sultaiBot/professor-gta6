import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const CATEGORIES = new Set([
  "updates",
  "side-missions",
  "secrets",
  "player-discoveries",
  "trophies",
  "videos",
  "story",
]);
const STATUSES = new Set(["confirmed", "rumor"]);
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const isCli = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isCli) {
  const file = process.argv[2] || new URL("./updates.json", import.meta.url);
  let raw;
  try {
    raw = readFileSync(file, "utf8");
  } catch (error) {
    console.error(`cannot read ${file}: ${error.message}`);
    process.exit(1);
  }
  let data;
  try {
    data = JSON.parse(raw);
  } catch (error) {
    console.error(`invalid JSON: ${error.message}`);
    process.exit(1);
  }
  const errors = validateUpdates(data);
  if (errors.length) {
    for (const error of errors) console.error(error);
    process.exit(1);
  }
  console.log(`ok ${data.items.length} items, updated ${data.updatedAt}`);
}

export function validateUpdates(data) {
  const errors = [];
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return ["root must be an object"];
  }
  if (data.schemaVersion !== 1) errors.push("schemaVersion must be 1");
  if (typeof data.updatedAt !== "string" || !DATE.test(data.updatedAt)) {
    errors.push("updatedAt must be YYYY-MM-DD");
  }
  if (!Array.isArray(data.items)) {
    errors.push("items must be an array");
    return errors;
  }
  const seen = new Set();
  data.items.forEach((item, index) => {
    const where = `items[${index}]`;
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      errors.push(`${where} must be an object`);
      return;
    }
    if (typeof item.id !== "string" || !ID.test(item.id)) errors.push(`${where}.id must be a slug`);
    else if (seen.has(item.id)) errors.push(`${where}.id duplicate ${item.id}`);
    else seen.add(item.id);
    if (typeof item.date !== "string" || !DATE.test(item.date)) errors.push(`${where}.date must be YYYY-MM-DD`);
    if (!CATEGORIES.has(item.category)) errors.push(`${where}.category is not allowed`);
    if (!STATUSES.has(item.status)) errors.push(`${where}.status must be confirmed or rumor`);
    for (const key of ["titleEn", "titleAr", "summaryAr"]) {
      if (typeof item[key] !== "string" || !item[key].trim()) errors.push(`${where}.${key} is required`);
    }
    for (const key of ["detailsAr", "location", "unlock", "reward"]) {
      if (item[key] !== undefined && typeof item[key] !== "string") errors.push(`${where}.${key} must be a string`);
    }
    if (item.chapterGate !== undefined && (!Number.isInteger(item.chapterGate) || item.chapterGate < 1 || item.chapterGate > 5)) {
      errors.push(`${where}.chapterGate must be an integer from 1 to 5`);
    }
    if (typeof item.spoiler !== "boolean") errors.push(`${where}.spoiler must be boolean`);
    if (typeof item.missable !== "boolean") errors.push(`${where}.missable must be boolean`);
    if (!Array.isArray(item.sources) || item.sources.length === 0) {
      errors.push(`${where}.sources must be a non-empty array`);
    } else {
      item.sources.forEach((source, sourceIndex) => {
        if (!source || typeof source.label !== "string" || !source.label.trim()) {
          errors.push(`${where}.sources[${sourceIndex}].label is required`);
        }
        if (!source || typeof source.url !== "string" || !/^https?:\/\//.test(source.url)) {
          errors.push(`${where}.sources[${sourceIndex}].url must be http(s)`);
        }
      });
    }
  });
  return errors;
}
