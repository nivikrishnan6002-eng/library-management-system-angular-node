const mongoose = require("mongoose");
const schema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  author: { type: String, required: true, trim: true, maxlength: 80 },
  isbn: { type: String, required: true, unique: true, trim: true },
  category: { type: String, required: true, trim: true },
  totalCopies: { type: Number, required: true, min: 1, default: 1 },
  availableCopies: { type: Number, min: 0, default: 1 }
}, { timestamps: true });
schema.pre("validate", function() {
  if (this.isNew) this.availableCopies = this.totalCopies;
  if (this.availableCopies > this.totalCopies) this.invalidate("availableCopies", "Cannot exceed total copies");
});
module.exports = mongoose.model("Book", schema);
