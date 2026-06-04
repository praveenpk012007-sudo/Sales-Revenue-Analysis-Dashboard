const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const xlsx = require('xlsx');
const { getModels } = require('../models');

// Helper function to map headers dynamically
function normalizeHeaders(row) {
  const normalized = {};
  const mappings = {
    order_id: ['order_id', 'order id', 'orderid', 'orderno', 'order_number', 'order number'],
    order_date: ['order_date', 'order date', 'date', 'orderdate', 'transaction date'],
    customer_name: ['customer_name', 'customer name', 'customer', 'customername', 'client'],
    product_name: ['product_name', 'product name', 'product', 'productname', 'item'],
    category: ['category', 'product_category', 'product category', 'type'],
    region: ['region', 'territory', 'location', 'country', 'state', 'city'],
    quantity: ['quantity', 'qty', 'units', 'volume', 'number of items'],
    unit_price: ['unit_price', 'unit price', 'price', 'unitprice', 'rate', 'cost'],
    total_amount: ['total_amount', 'total amount', 'total', 'amount', 'totalamount', 'revenue'],
    customer_segment: ['customer_segment', 'customer segment', 'segment', 'customer_type'],
    sales_rep: ['sales_rep', 'sales rep', 'representative', 'salesrep', 'salesperson', 'rep']
  };

  // Convert keys of row to lowercase for mapping
  const rowKeys = Object.keys(row);
  
  for (const [targetKey, variations] of Object.entries(mappings)) {
    let found = false;
    for (const key of rowKeys) {
      const lowerKey = key.trim().toLowerCase().replace(/[\s_-]+/g, ' ');
      if (variations.some(v => v.toLowerCase().replace(/[\s_-]+/g, ' ') === lowerKey || lowerKey.includes(v))) {
        normalized[targetKey] = row[key];
        found = true;
        break;
      }
    }
    // Fallback if not found, check direct key match
    if (!found) {
      normalized[targetKey] = null;
    }
  }

  return normalized;
}

// Parse date string or excel serial date
function parseDate(dateVal) {
  if (!dateVal) return new Date().toISOString().split('T')[0];

  // If it is a number (Excel date representation)
  if (!isNaN(dateVal) && typeof dateVal === 'number') {
    const excelEpoch = new Date(Date.UTC(1899, 11, 30));
    const date = new Date(excelEpoch.getTime() + dateVal * 24 * 60 * 60 * 1000);
    return date.toISOString().split('T')[0];
  }

  // Parse string date
  const dateStr = String(dateVal).trim();
  const timestamp = Date.parse(dateStr);
  if (!isNaN(timestamp)) {
    return new Date(timestamp).toISOString().split('T')[0];
  }

  // Try custom regex mapping for formats like DD/MM/YYYY or DD-MM-YYYY
  const dmyRegex = /^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/;
  const match = dateStr.match(dmyRegex);
  if (match) {
    const day = parseInt(match[1], 10);
    const month = parseInt(match[2], 10) - 1; // 0-indexed month
    const year = parseInt(match[3], 10);
    const parsedDate = new Date(Date.UTC(year, month, day));
    if (!isNaN(parsedDate.getTime())) {
      return parsedDate.toISOString().split('T')[0];
    }
  }

  // Fallback to today
  return new Date().toISOString().split('T')[0];
}

exports.uploadSalesFile = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded. Please upload a CSV or Excel file.' });
  }

  const { Sale } = getModels();
  const filePath = req.file.path;
  const fileExt = path.extname(req.file.originalname).toLowerCase();
  
  const records = [];
  const errors = [];
  let rowCount = 0;

  try {
    if (fileExt === '.csv') {
      // Parse CSV File
      await new Promise((resolve, reject) => {
        fs.createReadStream(filePath)
          .pipe(csv())
          .on('data', (row) => {
            rowCount++;
            try {
              const mapped = normalizeHeaders(row);
              
              // Basic validation
              if (!mapped.order_id || !mapped.product_name) {
                errors.push(`Row ${rowCount}: Missing critical identifiers (Order ID or Product Name)`);
                return;
              }

              const qty = parseInt(mapped.quantity || '0', 10);
              const price = parseFloat(mapped.unit_price || '0');
              const computedTotal = qty * price;
              const actualTotal = parseFloat(mapped.total_amount || computedTotal);

              records.push({
                order_id: String(mapped.order_id),
                order_date: parseDate(mapped.order_date),
                customer_name: mapped.customer_name ? String(mapped.customer_name) : 'Walk-in Customer',
                product_name: String(mapped.product_name),
                category: mapped.category ? String(mapped.category) : 'General',
                region: mapped.region ? String(mapped.region) : 'Unknown Region',
                quantity: qty || 1,
                unit_price: price || 0.0,
                total_amount: actualTotal || 0.0,
                customer_segment: mapped.customer_segment ? String(mapped.customer_segment) : 'Consumer',
                sales_rep: mapped.sales_rep ? String(mapped.sales_rep) : 'Representative'
              });
            } catch (err) {
              errors.push(`Row ${rowCount} formatting error: ${err.message}`);
            }
          })
          .on('end', resolve)
          .on('error', reject);
      });
    } else if (fileExt === '.xlsx' || fileExt === '.xls') {
      // Parse Excel File
      const workbook = xlsx.readFile(filePath);
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      const data = xlsx.utils.sheet_to_json(sheet);

      data.forEach((row, idx) => {
        rowCount = idx + 1;
        try {
          const mapped = normalizeHeaders(row);
          
          if (!mapped.order_id || !mapped.product_name) {
            errors.push(`Row ${rowCount}: Missing critical identifiers (Order ID or Product Name)`);
            return;
          }

          const qty = parseInt(mapped.quantity || '0', 10);
          const price = parseFloat(mapped.unit_price || '0');
          const computedTotal = qty * price;
          const actualTotal = parseFloat(mapped.total_amount || computedTotal);

          records.push({
            order_id: String(mapped.order_id),
            order_date: parseDate(mapped.order_date),
            customer_name: mapped.customer_name ? String(mapped.customer_name) : 'Walk-in Customer',
            product_name: String(mapped.product_name),
            category: mapped.category ? String(mapped.category) : 'General',
            region: mapped.region ? String(mapped.region) : 'Unknown Region',
            quantity: qty || 1,
            unit_price: price || 0.0,
            total_amount: actualTotal || 0.0,
            customer_segment: mapped.customer_segment ? String(mapped.customer_segment) : 'Consumer',
            sales_rep: mapped.sales_rep ? String(mapped.sales_rep) : 'Representative'
          });
        } catch (err) {
          errors.push(`Row ${rowCount} formatting error: ${err.message}`);
        }
      });
    } else {
      // Cleanup file
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      return res.status(400).json({ message: 'Invalid file format. Please upload .csv, .xls, or .xlsx files.' });
    }

    // Insert records to Database in batches
    if (records.length > 0) {
      console.log(`Inserting ${records.length} records into database in chunks of 500...`);
      const chunkSize = 500;
      for (let i = 0; i < records.length; i += chunkSize) {
        const chunk = records.slice(i, i + chunkSize);
        await Sale.bulkCreate(chunk);
      }
    }

    // Remove uploaded temp file
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    res.status(200).json({
      success: true,
      message: `Data import complete. Successfully processed ${records.length} of ${rowCount} records.`,
      importedCount: records.length,
      ignoredCount: rowCount - records.length,
      errors: errors.slice(0, 50) // Return first 50 errors for review
    });
  } catch (error) {
    console.error('File parsing/import error:', error);
    // Cleanup file
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    res.status(500).json({ message: 'Error processing uploaded file', error: error.message });
  }
};
