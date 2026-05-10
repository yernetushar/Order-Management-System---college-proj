const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name:        { type: String, required: true, trim: true },
  description: { type: String, trim: true },
  category:    { type: String, required: true },
  price:       { type: Number, required: true, min: 0 },
  stock:       { type: Number, required: true, min: 0, default: 0 },
  sku:         { type: String, unique: true, trim: true },
  imageUrl:    { type: String, default: null },
  isActive:    { type: Boolean, default: true },
  createdBy:   { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

productSchema.pre('save', function (next) {
  if (!this.sku) this.sku = 'SKU-' + Date.now().toString(36).toUpperCase();
  next();
});

module.exports = mongoose.model('Product', productSchema);