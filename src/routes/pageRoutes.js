const express = require("express");

const router = express.Router();

router.get("/", (req, res) => {
  res.render("index", {
    title: "Northstar Commerce"
  });
});

router.get("/account", (req, res) => {
  res.render("account", {
    title: "Account dashboard"
  });
});

module.exports = router;
