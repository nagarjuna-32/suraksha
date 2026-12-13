import store from '../services/store.js';

export const getProducts = (req, res) => {
  try {
    let products = store.getProducts();
    const { category, search, activeOnly } = req.query;

    if (activeOnly === 'true') {
      products = products.filter((p) => p.isActive !== false);
    }

    if (category) {
      products = products.filter((p) => p.category.toLowerCase() === category.toLowerCase());
    }

    if (search) {
      const q = search.toLowerCase();
      products = products.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.size.toLowerCase().includes(q)
      );
    }

    return res.json({ success: true, count: products.length, data: products });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getProductById = (req, res) => {
  try {
    const product = store.getProductById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    return res.json({ success: true, data: product });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const createProduct = (req, res) => {
  try {
    const { name, size, price, stock, sku, category, costPrice, lowStockThreshold, unit, caseUnits, description, imageUrl } = req.body;
    if (!name || !size || price === undefined) {
      return res.status(400).json({ success: false, message: 'Name, size, and selling price are required.' });
    }

    const generatedSku = sku || `AQ-${size.replace(/\s+/g, '').toUpperCase()}-${Date.now().toString().slice(-3)}`;

    const newProduct = store.createProduct({
      name,
      size,
      price: Number(price),
      costPrice: Number(costPrice || 0),
      stock: Number(stock || 0),
      sku: generatedSku,
      category: category || 'Bottled Water',
      lowStockThreshold: Number(lowStockThreshold || 100),
      unit: unit || 'Bottle',
      caseUnits: Number(caseUnits || 12),
      description: description || '',
      imageUrl: imageUrl || ''
    });

    return res.status(201).json({ success: true, message: 'Product created successfully', data: newProduct });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateProduct = (req, res) => {
  try {
    const updated = store.updateProduct(req.params.id, {
      ...req.body,
      updatedBy: req.user ? req.user.name : 'Admin'
    });
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    return res.json({ success: true, message: 'Product updated successfully', data: updated });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteProduct = (req, res) => {
  try {
    const success = store.deleteProduct(req.params.id);
    if (!success) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    return res.json({ success: true, message: 'Product deactivated successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
