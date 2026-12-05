
const fs = require("fs");
const path = require("path");

const dataFile = path.join(__dirname, "data", "store.json");
const backupFile = dataFile + ".before-products.bak";

const newProducts = [
  {
    name: "Multi-Tier Shoe Rack",
    category: "Home Organisation",
    description: "A practical rack for keeping shoes neatly organised.",
    price: 18000,
    stock: 10,
    unit: "1 unit",
    image: "images/product-011.jpg"
  },
  {
    name: "Bathroom Storage Shelf",
    category: "Home Organisation",
    description: "A convenient storage shelf for bathroom essentials.",
    price: 15000,
    stock: 10,
    unit: "1 unit",
    image: "images/product-012.jpg"
  },
  {
    name: "Portable Kitchen Gas Burner",
    category: "Kitchen",
    description: "A compact gas burner for cooking.",
    price: 8500,
    stock: 10,
    unit: "1 unit",
    image: "images/product-014.jpg"
  },
  {
    name: "Stainless Steel Dish Rack",
    category: "Kitchen",
    description: "A dish rack for organising plates and kitchen utensils.",
    price: 28000,
    stock: 10,
    unit: "1 unit",
    image: "images/product-015.jpg"
  },
  {
    name: "Kitchen Storage Basket",
    category: "Home Organisation",
    description: "A useful basket for organising household items.",
    price: 5500,
    stock: 10,
    unit: "1 unit",
    image: "images/product-019.jpg"
  },
  {
    name: "Expandable Wall Clothes Hanger",
    category: "Home Organisation",
    description: "A foldable hanger for hanging clothes and accessories.",
    price: 7500,
    stock: 10,
    unit: "1 unit",
    image: "images/product-023.jpg"
  },
  {
    name: "Kitchen Knife Set",
    category: "Kitchen",
    description: "A practical knife set for everyday food preparation.",
    price: 12000,
    stock: 10,
    unit: "Set",
    image: "images/product-025.jpg"
  },
  {
    name: "Electric Cooking Pot",
    category: "Appliances",
    description: "A convenient electric cooking appliance.",
    price: 35000,
    stock: 10,
    unit: "1 unit",
    image: "images/product-027.jpg"
  },
  {
    name: "Oil Dispenser Bottle Set",
    category: "Kitchen",
    description: "A set of bottles for storing and dispensing cooking oil.",
    price: 9000,
    stock: 10,
    unit: "Set",
    image: "images/product-029.jpg"
  },
  {
    name: "Jewellery and Watch Stand",
    category: "Home Accessories",
    description: "A decorative organiser for jewellery and watches.",
    price: 8000,
    stock: 10,
    unit: "1 unit",
    image: "images/product-033.jpg"
  },
  {
    name: "Wooden Cooking Utensil Set",
    category: "Kitchen",
    description: "Wooden utensils for everyday cooking.",
    price: 9500,
    stock: 10,
    unit: "Set",
    image: "images/product-034.jpg"
  },
  {
    name: "Digital Kitchen Scale",
    category: "Kitchen",
    description: "A digital scale for measuring cooking ingredients.",
    price: 12000,
    stock: 10,
    unit: "1 unit",
    image: "images/product-043.jpg"
  },
  {
    name: "Stainless Steel Kettle",
    category: "Kitchen",
    description: "A stainless steel kettle for heating water.",
    price: 18000,
    stock: 10,
    unit: "1 unit",
    image: "images/product-096.jpg"
  }
];

if (!fs.existsSync(dataFile)) {
  console.error("Store database not found.");
  process.exit(1);
}

const db = JSON.parse(fs.readFileSync(dataFile, "utf8"));

if (!Array.isArray(db.products)) {
  console.error("Products list is missing. No changes made.");
  process.exit(1);
}

const existingImages = new Set(
  db.products.map(p => p.image).filter(Boolean)
);

const existingNames = new Set(
  db.products.map(p => String(p.name || "").toLowerCase())
);

const toAdd = newProducts.filter(p =>
  !existingImages.has(p.image) &&
  !existingNames.has(p.name.toLowerCase())
);

if (toAdd.length === 0) {
  console.log("These products have already been added.");
  process.exit(0);
}

if (!fs.existsSync(backupFile)) {
  fs.copyFileSync(dataFile, backupFile);
}

let nextId = db.products.reduce(
  (max, p) => Math.max(max, Number(p.id) || 0),
  0
) + 1;

for (const product of toAdd) {
  db.products.push({
    id: nextId++,
    ...product,
    oldPrice: null,
    featured: false,
    active: true
  });
}

const tempFile = dataFile + ".tmp";

fs.writeFileSync(
  tempFile,
  JSON.stringify(db, null, 2) + "\n",
  "utf8"
);

fs.renameSync(tempFile, dataFile);

console.log(`Successfully added ${toAdd.length} products.`);
console.log("Existing products, users and orders were preserved.");
console.log("A database backup was created.");
