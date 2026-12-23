const mongoose = require("mongoose");
const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Enter a valid email"] },
  phone: { type: String, trim: true, default: "" }
}, { timestamps: true });
module.exports = mongoose.model("Member", schema);
