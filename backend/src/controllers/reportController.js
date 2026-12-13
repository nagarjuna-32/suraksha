import store from '../services/store.js';

export const getReportsData = (req, res) => {
  try {
    const invoices = store.getInvoices();
    const dispatches = store.getDispatches();
    const payments = store.getPayments();
    const products = store.getProducts();
    const customers = store.getCustomers();

    // 1. Sales & Revenue Calculation
    const totalGrossSales = invoices.reduce((sum, i) => sum + Number(i.grandTotal || 0), 0);
    const totalCollected = payments.reduce((sum, p) => sum + Number(p.amount || 0), 0);
    const totalOutstanding = invoices.reduce((sum, i) => sum + Number(i.balanceAmount || 0), 0);

    // 2. Product-wise Sales and Dispatches
    const productStats = products.map((p) => {
      let unitsBilled = 0;
      let revenueBilled = 0;
      invoices.forEach((inv) => {
        (inv.items || []).forEach((item) => {
          if (item.productId === p.id) {
            unitsBilled += Number(item.quantity || 0);
            revenueBilled += Number(item.total || 0);
          }
        });
      });

      let unitsDispatched = 0;
      dispatches.forEach((dsp) => {
        (dsp.items || []).forEach((item) => {
          if (item.productId === p.id) {
            unitsDispatched += Number(item.dispatchedQuantity || 0);
          }
        });
      });

      return {
        id: p.id,
        name: p.name,
        size: p.size,
        stock: p.stock,
        unitsBilled,
        revenueBilled: Number(revenueBilled.toFixed(2)),
        unitsDispatched,
        pendingDispatch: Math.max(0, unitsBilled - unitsDispatched)
      };
    });

    // 3. Customer-wise Sales
    const customerStats = customers.map((c) => {
      const cInvoices = invoices.filter((i) => i.customerId === c.id || i.customerId === c.customerId);
      const totalPurchased = cInvoices.reduce((sum, i) => sum + Number(i.grandTotal || 0), 0);
      const ordersCount = cInvoices.length;

      return {
        id: c.id,
        customerId: c.customerId,
        name: c.name,
        type: c.customerType,
        totalPurchased: Number(totalPurchased.toFixed(2)),
        ordersCount,
        outstandingBalance: c.outstandingBalance
      };
    }).sort((a, b) => b.totalPurchased - a.totalPurchased);

    // 4. Daily Sales Trend (last 7-14 days breakdown)
    const dailySalesMap = {};
    invoices.forEach((inv) => {
      const day = inv.date.slice(0, 10);
      if (!dailySalesMap[day]) {
        dailySalesMap[day] = { date: day, sales: 0, orders: 0, collections: 0 };
      }
      dailySalesMap[day].sales += Number(inv.grandTotal || 0);
      dailySalesMap[day].orders += 1;
    });

    payments.forEach((pay) => {
      const day = pay.date.slice(0, 10);
      if (!dailySalesMap[day]) {
        dailySalesMap[day] = { date: day, sales: 0, orders: 0, collections: 0 };
      }
      dailySalesMap[day].collections += Number(pay.amount || 0);
    });

    const dailySalesArray = Object.values(dailySalesMap).sort((a, b) => a.date.localeCompare(b.date));

    // 5. Monthly Comparison (mock/aggregated months)
    const monthlyData = [
      { month: 'Oct 2025', sales: 48500, collections: 45000, dispatches: 3800 },
      { month: 'Nov 2025', sales: 62000, collections: 58000, dispatches: 4900 },
      { month: 'Dec 2025', sales: 74000, collections: 71000, dispatches: 5800 },
      { month: 'Jan 2026', sales: 81500, collections: 79000, dispatches: 6400 },
      {
        month: 'Feb 2026',
        sales: Number(totalGrossSales.toFixed(2)),
        collections: Number(totalCollected.toFixed(2)),
        dispatches: dispatches.reduce((s, d) => s + (d.items || []).reduce((q, i) => q + Number(i.dispatchedQuantity || 0), 0), 0)
      }
    ];

    return res.json({
      success: true,
      data: {
        totalGrossSales: Number(totalGrossSales.toFixed(2)),
        totalCollected: Number(totalCollected.toFixed(2)),
        totalOutstanding: Number(totalOutstanding.toFixed(2)),
        productStats,
        customerStats,
        dailySales: dailySalesArray,
        monthlyData
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const exportReportCSV = (req, res) => {
  try {
    const { reportType } = req.params;
    let csvRows = [];
    let filename = `suraksha-report-${Date.now()}.csv`;

    if (reportType === 'products') {
      filename = `product-sales-report.csv`;
      csvRows.push(['Product ID', 'Product Name', 'Bottle Size', 'Current Stock', 'Units Billed', 'Revenue Generated']);
      const products = store.getProducts();
      const invoices = store.getInvoices();
      products.forEach((p) => {
        let units = 0;
        let rev = 0;
        invoices.forEach((inv) => {
          (inv.items || []).forEach((item) => {
            if (item.productId === p.id) {
              units += Number(item.quantity || 0);
              rev += Number(item.total || 0);
            }
          });
        });
        csvRows.push([p.id, `"${p.name}"`, p.size, p.stock, units, rev.toFixed(2)]);
      });
    } else if (reportType === 'invoices') {
      filename = `invoices-report.csv`;
      csvRows.push(['Invoice Number', 'Date', 'Customer Name', 'Subtotal', 'Discount', 'Tax', 'Grand Total', 'Paid', 'Balance', 'Status']);
      const invoices = store.getInvoices();
      invoices.forEach((i) => {
        csvRows.push([
          i.invoiceNumber,
          i.date.slice(0, 10),
          `"${i.customerName}"`,
          i.subtotal,
          i.discount,
          i.taxAmount,
          i.grandTotal,
          i.paidAmount,
          i.balanceAmount,
          i.paymentStatus
        ]);
      });
    } else if (reportType === 'dispatches') {
      filename = `dispatches-report.csv`;
      csvRows.push(['Dispatch #', 'Date', 'Customer', 'Vehicle Number', 'Driver', 'Items Dispatched', 'Status']);
      const dispatches = store.getDispatches();
      dispatches.forEach((d) => {
        const itemsSummary = (d.items || []).map((it) => `${it.productName} (${it.dispatchedQuantity})`).join('; ');
        csvRows.push([
          d.dispatchNumber,
          d.date.slice(0, 10),
          `"${d.customerName}"`,
          d.vehicleNumber || 'N/A',
          d.driverName || 'N/A',
          `"${itemsSummary}"`,
          d.status
        ]);
      });
    } else {
      // Default: Customer summary
      filename = `customer-summary-report.csv`;
      csvRows.push(['Customer ID', 'Business Name', 'Type', 'Mobile', 'Outstanding Balance']);
      const customers = store.getCustomers();
      customers.forEach((c) => {
        csvRows.push([c.customerId, `"${c.name}"`, c.customerType, c.mobile, c.outstandingBalance]);
      });
    }

    const csvContent = csvRows.map((e) => e.join(',')).join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    return res.status(200).send(csvContent);
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
