const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  orderNumber: { type: String, unique: true },
  customer:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items:       [{ type: mongoose.Schema.Types.ObjectId, ref: 'OrderItem' }],
  status: {
    type: String,
    enum: ['pending','confirmed','processing','shipped','delivered','cancelled'],
    default: 'pending'
  },
  totalAmount:     { type: Number, required: true, min: 0 },
  shippingAddress: {
    street: String, city: String, state: String, zipCode: String,
    country: { type: String, default: 'India' }
  },
  paymentStatus: { type: String, enum: ['pending','paid','failed','refunded'], default: 'pending' },
  paymentMethod: { type: String, enum: ['cod','online','card'], default: 'cod' },
  notes:         { type: String },
  processedBy:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  statusHistory: [{
    status:    String,
    changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    changedAt: { type: Date, default: Date.now },
    note:      String,
  }],
}, { timestamps: true });

orderSchema.pre('save', function (next) {
  if (!this.orderNumber) this.orderNumber = 'ORD-' + Date.now().toString(36).toUpperCase();
  next();
});

module.exports = mongoose.model('Order', orderSchema);