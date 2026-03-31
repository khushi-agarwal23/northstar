const express = require("express");

const Product = require("../models/Product");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    return res.json({ success: true, products });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Unable to fetch products." });
  }
});

router.put("/:id", requireAuth, async (req, res) => {
  try {
    const { name, category, description, image, badge, price, stock } = req.body;

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      {
        name,
        category,
        description,
        image,
        badge,
        price,
        stock
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found." });
    }

    return res.json({ success: true, message: "Product updated.", product });
  } catch (error) {
    return res.status(400).json({ success: false, message: "Unable to update product." });
  }
});

module.exports = router;
