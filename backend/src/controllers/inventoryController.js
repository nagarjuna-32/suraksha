import store from '../services/store.js';

export const getInventorySummary = (req, res) => {
  try {
    const products = store.getProducts();
    const transactions = store.getStockTransactions();

    const productStockDetails = products.map((p) => {
      const isLowStock = Number(p.stock) <= Number(p.lowStockThreshold);
      const stockValue = Number((Number(p.stock) * Number(p.price)).toFixed(2));
      const costValue = Number((Number(p.stock) * Number(p.costPrice || 0)).toFixed(2));

      return {
        id: p.id,
        sku: p.sku,
        name: p.name,
        size: p.size,
        category: p.category,
        stock: p.stock,
        lowStockThreshold: p.lowStockThreshold,
        price: p.price,
        costPrice: p.costPrice,
        stockValue,
        costValue,
        isLowStock,
        status: p.stock === 0 ? 'Out of Stock' : isLowStock ? 'Low Stock' : 'Optimal Stock'
      };
    });

    const totalUnits = productStockDetails.reduce((sum, p) => sum + p.stock, 0);
    const totalInventoryValue = productStockDetails.reduce((sum, p) => sum + p.stockValue, 0);
    const lowStockCount = productStockDetails.filter((p) => p.isLowStock).length;

    return res.json({
      success: true,
      data: {
        totalUnits,
        totalInventoryValue: Number(totalInventoryValue.toFixed(2)),
        lowStockCount,
        products: productStockDetails,
        recentMovements: transactions.slice(0, 20)
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getStockTransactions = (req, res) => {
  try {
    let transactions = store.getStockTransactions();
    const { productId, type, search } = req.query;

    if (productId) {
      transactions = transactions.filter((t) => t.productId === productId);
    }

    if (type) {
      transactions = transactions.filter((t) => t.type.toLowerCase() === type.toLowerCase());
    }

    if (search) {
      const q = search.toLowerCase();
      transactions = transactions.filter(
        (t) =>
          t.productName.toLowerCase().includes(q) ||
          t.size.toLowerCase().includes(q) ||
          (t.referenceId && t.referenceId.toLowerCase().includes(q)) ||
          t.transactionId.toLowerCase().includes(q)
      );
    }

    return res.json({ success: true, count: transactions.length, data: transactions });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const recordStockIn = (req, res) => {
  try {
    const { productId, quantity, notes, referenceId } = req.body;
    if (!productId || !quantity || Number(quantity) <= 0) {
      return res.status(400).json({ success: false, message: 'Product ID and valid quantity greater than 0 are required.' });
    }

    const result = store.recordStockIn(
      productId,
      quantity,
      notes,
      req.user ? req.user.name : 'Staff',
      referenceId
    );

    return res.status(201).json({
      success: true,
      message: `Stock-in recorded successfully. Added ${quantity} units to inventory.`,
      data: result
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};
