const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  order:      { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
  product:    { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  quantity:   { type: Number, required: true, min: 1 },
  unitPrice:  { type: Number, required: true, min: 0 },
  totalPrice: { type: Number, required: true, min: 0 },
  productSnapshot: { name: String, sku: String, category: String },
}, { timestamps: true });

orderItemSchema.pre('save', function (next) {
  this.totalPrice = this.quantity * this.unitPrice;
  next();
});

module.exports = mongoose.model('OrderItem', orderItemSchema);