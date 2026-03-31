const Product = require("../models/Product");

const defaultProducts = [
  {
    name: "Aster Carry Pack",
    category: "Travel",
    price: 94,
    stock: 14,
    badge: "Best seller",
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80",
    description: "Weather-ready backpack with padded laptop sleeve and structured pocketing."
  },
  {
    name: "Solstice Bottle",
    category: "Hydration",
    price: 38,
    stock: 28,
    badge: "New",
    image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=900&q=80",
    description: "Double-wall steel bottle designed to keep drinks cold through the workday."
  },
  {
    name: "Ledger Desk Tray",
    category: "Workspace",
    price: 42,
    stock: 19,
    badge: "Studio pick",
    image: "https://images.unsplash.com/photo-1517502884422-41eaead166d4?auto=format&fit=crop&w=900&q=80",
    description: "Minimal tray for cards, pens, cables, and the desk clutter that builds up."
  },
  {
    name: "Northstar Lamp",
    category: "Lighting",
    price: 122,
    stock: 8,
    badge: "Limited",
    image: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80",
    description: "Portable ambient lamp with touch dimming and a warm, calm glow."
  }
];

async function seedProducts() {
  const existingCount = await Product.countDocuments();
  if (existingCount > 0) {
    return;
  }

  await Product.insertMany(defaultProducts);
  console.log("Seeded starter products.");
}

module.exports = { seedProducts };
