const router = require('express').Router();
const { getOrders, getOrderById, createOrder, updateOrderStatus, cancelOrder, getStats } = require('../controllers/order.controller');
const { protect, authorize } = require('../middleware/auth.middleware');

router.get('/stats',       protect, authorize('admin', 'manager'), getStats);
router.get('/',            protect, getOrders);
router.get('/:id',         protect, getOrderById);
router.post('/',           protect, createOrder);
router.put('/:id/status',  protect, authorize('admin', 'manager'), updateOrderStatus);
router.put('/:id/cancel',  protect, cancelOrder);

module.exports = router;