const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Controllers
const authController = require('../controllers/authController');
const uploadController = require('../controllers/uploadController');
const analyticsController = require('../controllers/analyticsController');

// Middlewares
const { verifyToken } = require('../middleware/auth');

// Multer Upload Configuration
const uploadDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext === '.csv' || ext === '.xlsx' || ext === '.xls') {
      cb(null, true);
    } else {
      cb(new Error('Only CSV or Excel spreadsheets are allowed.'));
    }
  },
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// Authentication Routes
router.post('/auth/register', authController.register);
router.post('/auth/login', authController.login);
router.get('/auth/me', verifyToken, authController.getMe);

// Upload Route
router.post('/upload', verifyToken, upload.single('file'), uploadController.uploadSalesFile);

// Analytics & KPI Routes
router.get('/sales', verifyToken, analyticsController.getSales);
router.get('/analytics/kpis', verifyToken, analyticsController.getKpis);
router.get('/analytics/charts', verifyToken, analyticsController.getChartData);
router.get('/analytics/insights', verifyToken, analyticsController.getInsights);
router.get('/analytics/filters', verifyToken, analyticsController.getFilterOptions);

// Public sample CSV generator for quick testing/onboarding
router.get('/template/download', (req, res) => {
  const csvHeaders = 'order_id,order_date,customer_name,product_name,category,region,quantity,unit_price,total_amount,customer_segment,sales_rep\n';
  
  const sampleRows = [
    ['ORD-1001', '2026-01-10', 'Olivia Vance', 'iPhone 15 Pro', 'Electronics', 'North America', 1, 999.00, 999.00, 'Consumer', 'John Doe'],
    ['ORD-1002', '2026-01-15', 'Emma Watson', 'MacBook Pro 14', 'Electronics', 'Europe', 1, 1999.00, 1999.00, 'Corporate', 'Alice Smith'],
    ['ORD-1003', '2026-01-20', 'Michael Brown', 'Ergonomic Desk Chair', 'Furniture', 'Asia-Pacific', 2, 250.00, 500.00, 'Home Office', 'Bob Johnson'],
    ['ORD-1004', '2026-01-25', 'Sophia Loren', 'Premium Notebook Set', 'Office Supplies', 'Europe', 5, 12.50, 62.50, 'Consumer', 'Alice Smith'],
    ['ORD-1005', '2026-02-02', 'David Beck', 'UltraWide Monitor 34', 'Electronics', 'North America', 1, 450.00, 450.00, 'Corporate', 'John Doe'],
    ['ORD-1006', '2026-02-12', 'James Bond', 'Noise Cancelling Headphones', 'Electronics', 'Europe', 2, 300.00, 600.00, 'Consumer', 'Alice Smith'],
    ['ORD-1007', '2026-02-18', 'Lady Gaga', 'Standing Desk Converter', 'Furniture', 'North America', 1, 180.00, 180.00, 'Corporate', 'John Doe'],
    ['ORD-1008', '2026-02-27', 'Elon Musk', 'Wireless Mouse & Keyboard', 'Electronics', 'North America', 3, 85.00, 255.00, 'Corporate', 'John Doe'],
    ['ORD-1009', '2026-03-05', 'Bill Gates', 'Dry Erase Whiteboard', 'Office Supplies', 'Asia-Pacific', 10, 45.00, 450.00, 'Corporate', 'Bob Johnson'],
    ['ORD-1010', '2026-03-14', 'Keanu Reeves', 'Leather Executive Chair', 'Furniture', 'Europe', 1, 350.00, 350.00, 'Consumer', 'Alice Smith'],
    ['ORD-1011', '2026-03-22', 'Taylor Swift', 'iPad Air 11-inch', 'Electronics', 'Asia-Pacific', 1, 599.00, 599.00, 'Consumer', 'Bob Johnson'],
    ['ORD-1012', '2026-04-03', 'Will Smith', 'Gel Pen Pack of 12', 'Office Supplies', 'North America', 8, 15.00, 120.00, 'Consumer', 'John Doe'],
    ['ORD-1013', '2026-04-10', 'Scarlett Johansson', 'Mechanical Keyboard RGB', 'Electronics', 'Europe', 2, 120.00, 240.00, 'Corporate', 'Alice Smith'],
    ['ORD-1014', '2026-04-18', 'Dwayne Johnson', 'Heavy Duty Steel Shelving', 'Furniture', 'North America', 4, 110.00, 440.00, 'Home Office', 'John Doe'],
    ['ORD-1015', '2026-05-01', 'Chris Evans', 'Fountain Pen Classic', 'Office Supplies', 'Europe', 1, 85.00, 85.00, 'Consumer', 'Alice Smith'],
    ['ORD-1016', '2026-05-15', 'Tom Holland', 'Bluetooth Speaker Waterproof', 'Electronics', 'Asia-Pacific', 3, 60.00, 180.00, 'Consumer', 'Bob Johnson'],
    ['ORD-1017', '2026-05-24', 'Zendaya Coleman', 'Dual Monitor Arm Mount', 'Office Supplies', 'Europe', 1, 95.00, 95.00, 'Corporate', 'Alice Smith'],
    ['ORD-1018', '2026-06-01', 'Brad Pitt', 'Coffee Mug Ceramic 4-pack', 'Office Supplies', 'North America', 2, 24.00, 48.00, 'Consumer', 'John Doe']
  ];

  let csvContent = csvHeaders;
  sampleRows.forEach(row => {
    csvContent += row.map(cell => {
      const cellStr = String(cell);
      if (cellStr.includes(',') || cellStr.includes('"') || cellStr.includes('\n')) {
        return `"${cellStr.replace(/"/g, '""')}"`;
      }
      return cellStr;
    }).join(',') + '\n';
  });

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename=sales_template.csv');
  res.status(200).send(csvContent);
});

module.exports = router;
