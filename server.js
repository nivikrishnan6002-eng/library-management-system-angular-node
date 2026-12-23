
const express = require("express");
const app = require("./api/app");

if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 5000;

  app.listen(PORT, () => {
    console.log(`Library API running on port ${PORT}`);
  });
}

module.exports = app;
