
const fs = require("fs");
const path = require("path");

const dataFile = path.join(__dirname, "data", "store.json");
const backupFile = dataFile + ".before-removing-samples.bak";

const sampleNames = [
  "Premium Long Grain Rice",
  "Cooking Oil",
  "Electric Standing Fan",
  "Stainless Steel Cooking Pot Set",
  "Dinner Plate Set",
  "Household Cleaning Pack",
  "Personal Hair Clipper",
  "Insulated Cooler"
];

const db = JSON.parse(fs.readFileSync(dataFile, "utf8"));

if (!Array.isArray(db.products)) {
  console.error("Products list not found. No changes made.");
  process.exit(1);
}

const before = db.products.length;

const removed = db.products.filter(product =>
  sampleNames.includes(product.name)
);

if (removed.length === 0) {
  console.log("No matching sample products found. Nothing changed.");
  process.exit(0);
}

if (!fs.existsSync(backupFile)) {
  fs.copyFileSync(dataFile, backupFile);
}

db.products = db.products.filter(product =>
  !sampleNames.includes(product.name)
);

const tempFile = dataFile + ".tmp";

fs.writeFileSync(
  tempFile,
  JSON.stringify(db, null, 2) + "\n",
  "utf8"
);

fs.renameSync(tempFile, dataFile);

console.log(`Removed ${removed.length} original sample products.`);
console.log(`Products remaining: ${db.products.length}`);
console.log("Customer accounts and orders were preserved.");
console.log("A database backup was created.");
