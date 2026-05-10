const Product = require('../models/Product.model');
const { createAuditLog } = require('../middleware/audit.middleware');

const getProducts = async (req, res) => {
  try {
    const { category, search, page = 1, limit = 10 } = req.query;
    const query = { isActive: true };
    if (category) query.category = category;
    if (search)   query.$or = [{ name: { $regex: search, $options: 'i' } }, { sku: { $regex: search, $options: 'i' } }];

    const total    = await Product.countDocuments(query);
    const products = await Product.find(query).skip((page - 1) * limit).limit(Number(limit)).sort({ createdAt: -1 });
    res.json({ success: true, total, page: Number(page), products });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });
    res.json({ success: true, product });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const createProduct = async (req, res) => {
  try {
    const productData = { ...req.body, createdBy: req.user._id };
    if (req.file) {
      productData.imageUrl = `${req.protocol}://${req.get('host')}/uploads/products/${req.file.filename}`;
    }
try {
    console.log('BODY:', req.body);
    console.log('FILE:', req.file);
    // ...
  } catch (err) {
    console.error('CREATE ERROR:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
    const product = await Product.create(productData);
    await createAuditLog({ action: 'PRODUCT_CREATED', performedBy: req.user._id,
      targetCollection: 'products', targetId: product._id,
      newValue: { name: product.name, price: product.price },
      description: `Product created: ${product.name}`, req });
    res.status(201).json({ success: true, product });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });

    const prev = { name: product.name, price: product.price, stock: product.stock };
    Object.assign(product, req.body);

    if (req.file) {
      product.imageUrl = `${req.protocol}://${req.get('host')}/uploads/products/${req.file.filename}`;
    }

    await product.save();

    await createAuditLog({ action: 'PRODUCT_UPDATED', performedBy: req.user._id,
      targetCollection: 'products', targetId: product._id,
      previousValue: prev, newValue: req.body,
      description: `Product updated: ${product.name}`, req });

    res.json({ success: true, product });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });
    product.isActive = false;
    await product.save();
    await createAuditLog({ action: 'PRODUCT_DELETED', performedBy: req.user._id,
      targetCollection: 'products', targetId: product._id,
      description: `Product soft-deleted: ${product.name}`, req });
    res.json({ success: true, message: 'Product removed.' });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

module.exports = { getProducts, getProductById, createProduct, updateProduct, deleteProduct };