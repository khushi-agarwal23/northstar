const express = require("express");

const router = express.Router();

router.get("/", (req, res) => {
  return res.json({
    success: true,
    authenticated: Boolean(req.session.user),
    user: req.session.user || null
  });
});

module.exports = router;
