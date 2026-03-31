const express = require("express");

const Product = require("../models/Product");

const router = express.Router();

function getCart(req) {
  if (!req.session.cart) {
    req.session.cart = [];
  }

  return req.session.cart;
}

router.get("/", async (req, res) => {
  const cart = getCart(req);
  const detailedItems = await Promise.all(
    cart.map(async (item) => {
      const product = await Product.findById(item.productId);
      if (!product) {
        return null;
      }

      return {
        productId: String(product._id),
        name: product.name,
        price: product.price,
        quantity: item.quantity,
        image: product.image
      };
    })
  );

  const items = detailedItems.filter(Boolean);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return res.json({ success: true, items, subtotal });
});

router.post("/items", async (req, res) => {
  const { productId, quantity = 1 } = req.body;
  const product = await Product.findById(productId);

  if (!product) {
    return res.status(404).json({ success: false, message: "Product not found." });
  }

  const cart = getCart(req);
  const existingItem = cart.find((item) => item.productId === productId);

  if (existingItem) {
    existingItem.quantity += Number(quantity);
  } else {
    cart.push({ productId, quantity: Number(quantity) });
  }

  return res.json({ success: true, message: "Added to cart." });
});

router.patch("/items/:productId", (req, res) => {
  const { quantity } = req.body;
  const cart = getCart(req);
  const item = cart.find((entry) => entry.productId === req.params.productId);

  if (!item) {
    return res.status(404).json({ success: false, message: "Cart item not found." });
  }

  item.quantity = Number(quantity);

  if (item.quantity <= 0) {
    req.session.cart = cart.filter((entry) => entry.productId !== req.params.productId);
  }

  return res.json({ success: true, message: "Cart updated." });
});

router.delete("/items/:productId", (req, res) => {
  const cart = getCart(req);
  req.session.cart = cart.filter((entry) => entry.productId !== req.params.productId);
  return res.json({ success: true, message: "Item removed from cart." });
});

module.exports = router;
