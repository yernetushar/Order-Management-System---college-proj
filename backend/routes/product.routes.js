const router = require('express').Router();
const { getProducts, getProductById, createProduct, updateProduct, deleteProduct } = require('../controllers/product.controller');
const { protect, authorize } = require('../middleware/auth.middleware');
const upload = require('../middleware/upload.middleware');

router.get('/',     protect, getProducts);
router.get('/:id',  protect, getProductById);
router.post('/',    protect, authorize('admin', 'manager'), upload.single('image'), createProduct);
router.put('/:id',  protect, authorize('admin', 'manager'), upload.single('image'), updateProduct);
router.delete('/:id', protect, authorize('admin'), deleteProduct);

module.exports = router;