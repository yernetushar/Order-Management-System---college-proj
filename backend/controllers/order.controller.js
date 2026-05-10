const Order     = require('../models/Order.model');
const OrderItem = require('../models/OrderItem.model');
const Product   = require('../models/Product.model');
const { createAuditLog } = require('../middleware/audit.middleware');

const getOrders = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const query = {};

    // Customers see only their orders
    if (req.user.role === 'customer') query.customer = req.user._id;
    if (status) query.status = status;

    const total  = await Order.countDocuments(query);
    const orders = await Order.find(query)
      .populate('customer', 'name email')
      .populate({ path: 'items', populate: { path: 'product', select: 'name sku' } })
      .skip((page - 1) * limit).limit(Number(limit)).sort({ createdAt: -1 });

    res.json({ success: true, total, page: Number(page), orders });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('customer', 'name email')
      .populate('processedBy', 'name')
      .populate({ path: 'items', populate: { path: 'product', select: 'name sku price' } });

    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });

    // Customers can only view their own orders
    if (req.user.role === 'customer' && order.customer._id.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Access denied.' });

    res.json({ success: true, order });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const createOrder = async (req, res) => {
  try {
    const { items, shippingAddress, paymentMethod, notes } = req.body;
    // items: [{ productId, quantity }]

    let totalAmount = 0;
    const orderItemIds = [];

    // Create a placeholder order first to get its ID
    const order = new Order({
      customer: req.user._id,
      totalAmount: 0,
      shippingAddress,
      paymentMethod,
      notes,
      statusHistory: [{ status: 'pending', changedBy: req.user._id, note: 'Order placed' }]
    });
    await order.save();

    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product || !product.isActive) throw new Error(`Product ${item.productId} not available.`);
      if (product.stock < item.quantity)  throw new Error(`Insufficient stock for ${product.name}.`);

      const orderItem = await OrderItem.create({
        order: order._id, product: product._id,
        quantity: item.quantity, unitPrice: product.price,
        totalPrice: item.quantity * product.price,
        productSnapshot: { name: product.name, sku: product.sku, category: product.category }
      });

      // Deduct stock
      product.stock -= item.quantity;
      await product.save();

      orderItemIds.push(orderItem._id);
      totalAmount += orderItem.totalPrice;
    }

    order.items = orderItemIds;
    order.totalAmount = totalAmount;
    await order.save();

    await createAuditLog({ action: 'ORDER_CREATED', performedBy: req.user._id,
      targetCollection: 'orders', targetId: order._id,
      newValue: { orderNumber: order.orderNumber, totalAmount },
      description: `Order created: ${order.orderNumber}`, req });

    res.status(201).json({ success: true, order });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const updateOrderStatus = async (req, res) => {
  try {
    const { status, note } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });

    const prevStatus = order.status;
    order.status = status;
    order.processedBy = req.user._id;
    order.statusHistory.push({ status, changedBy: req.user._id, note });
    await order.save();

    await createAuditLog({ action: 'ORDER_STATUS_CHANGED', performedBy: req.user._id,
      targetCollection: 'orders', targetId: order._id,
      previousValue: { status: prevStatus }, newValue: { status },
      description: `Order ${order.orderNumber}: ${prevStatus} → ${status}`, req });

    res.json({ success: true, order });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const cancelOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('items');
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });

    if (req.user.role === 'customer' && order.customer.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Access denied.' });

    if (['delivered', 'cancelled'].includes(order.status))
      return res.status(400).json({ success: false, message: `Cannot cancel a ${order.status} order.` });

    // Restore stock
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
    }

    order.status = 'cancelled';
    order.statusHistory.push({ status: 'cancelled', changedBy: req.user._id, note: 'Cancelled by user' });
    await order.save();

    res.json({ success: true, message: 'Order cancelled and stock restored.' });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

// Dashboard stats (admin/manager)
const getStats = async (req, res) => {
  try {
    const totalOrders    = await Order.countDocuments();
    const totalRevenue   = await Order.aggregate([{ $group: { _id: null, total: { $sum: '$totalAmount' } } }]);
    const ordersByStatus = await Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]);
    const recentOrders   = await Order.find().populate('customer', 'name').sort({ createdAt: -1 }).limit(5);

    res.json({ success: true, stats: {
      totalOrders,
      totalRevenue: totalRevenue[0]?.total || 0,
      ordersByStatus,
      recentOrders,
    }});
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

module.exports = { getOrders, getOrderById, createOrder, updateOrderStatus, cancelOrder, getStats };