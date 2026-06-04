const { getModels } = require('../models');
const { Op, fn, col, literal } = require('sequelize');

// Helper to build filtering where clause
const buildWhereClause = (query) => {
  const where = {};
  
  const { startDate, endDate, category, region, customerSegment, salesRep, search } = query;

  if (startDate && endDate) {
    where.order_date = { [Op.between]: [startDate, endDate] };
  } else if (startDate) {
    where.order_date = { [Op.gte]: startDate };
  } else if (endDate) {
    where.order_date = { [Op.lte]: endDate };
  }

  if (category) {
    where.category = category;
  }
  
  if (region) {
    where.region = region;
  }
  
  if (customerSegment) {
    where.customer_segment = customerSegment;
  }
  
  if (salesRep) {
    where.sales_rep = salesRep;
  }

  if (search) {
    where[Op.or] = [
      { order_id: { [Op.like]: `%${search}%` } },
      { customer_name: { [Op.like]: `%${search}%` } },
      { product_name: { [Op.like]: `%${search}%` } }
    ];
  }

  return where;
};

// GET /api/sales - List with search, filters, pagination and sorting
exports.getSales = async (req, res) => {
  try {
    const { Sale } = getModels();
    const where = buildWhereClause(req.query);
    
    const page = parseInt(req.query.page || '1', 10);
    const limit = parseInt(req.query.limit || '10', 10);
    const offset = (page - 1) * limit;
    
    const sortBy = req.query.sortBy || 'order_date';
    const sortOrder = req.query.sortOrder || 'DESC';

    // Validate sorting parameters to prevent SQL injection
    const allowedSortFields = [
      'id', 'order_id', 'order_date', 'customer_name', 
      'product_name', 'category', 'region', 'quantity', 
      'unit_price', 'total_amount', 'customer_segment', 'sales_rep'
    ];
    
    const orderField = allowedSortFields.includes(sortBy) ? sortBy : 'order_date';
    const orderDirection = ['ASC', 'DESC'].includes(sortOrder.toUpperCase()) ? sortOrder.toUpperCase() : 'DESC';

    const { count, rows } = await Sale.findAndCountAll({
      where,
      order: [[orderField, orderDirection]],
      limit,
      offset
    });

    res.json({
      success: true,
      data: rows,
      pagination: {
        totalItems: count,
        totalPages: Math.ceil(count / limit),
        currentPage: page,
        limit
      }
    });
  } catch (error) {
    console.error('Error fetching sales list:', error);
    res.status(500).json({ message: 'Error retrieving sales records', error: error.message });
  }
};

// GET /api/analytics/kpis - Calculate KPI metrics
exports.getKpis = async (req, res) => {
  try {
    const { Sale } = getModels();
    const where = buildWhereClause(req.query);

    // 1. Core aggregates
    const stats = await Sale.findOne({
      where,
      attributes: [
        [fn('SUM', col('total_amount')), 'totalRevenue'],
        [fn('SUM', col('quantity')), 'totalSalesQuantity'],
        [fn('COUNT', fn('DISTINCT', col('order_id'))), 'totalOrders'],
        [fn('AVG', col('total_amount')), 'avgOrderValue']
      ],
      raw: true
    });

    const totalRevenue = parseFloat(stats.totalRevenue || 0);
    const totalSalesQuantity = parseInt(stats.totalSalesQuantity || 0, 10);
    const totalOrders = parseInt(stats.totalOrders || 0, 10);
    const avgOrderValue = totalOrders > 0 ? (totalRevenue / totalOrders) : 0;

    // 2. Top-Selling Product (by revenue)
    const topProduct = await Sale.findOne({
      where,
      attributes: [
        'product_name',
        [fn('SUM', col('total_amount')), 'revenue']
      ],
      group: ['product_name'],
      order: [[literal('revenue'), 'DESC']],
      limit: 1,
      raw: true
    });

    // 3. Best Performing Region
    const topRegion = await Sale.findOne({
      where,
      attributes: [
        'region',
        [fn('SUM', col('total_amount')), 'revenue']
      ],
      group: ['region'],
      order: [[literal('revenue'), 'DESC']],
      limit: 1,
      raw: true
    });

    // 4. Monthly Growth Rate
    // Get revenue grouped by month to calculate growth rate
    const monthlyRev = await Sale.findAll({
      where,
      attributes: [
        [fn('SUBSTR', col('order_date'), 1, 7), 'month'], // 'YYYY-MM'
        [fn('SUM', col('total_amount')), 'revenue']
      ],
      group: [literal('month')],
      order: [[literal('month'), 'ASC']],
      raw: true
    });

    let growthRate = 0;
    if (monthlyRev.length >= 2) {
      const currentMonthRev = parseFloat(monthlyRev[monthlyRev.length - 1].revenue);
      const prevMonthRev = parseFloat(monthlyRev[monthlyRev.length - 2].revenue);
      if (prevMonthRev > 0) {
        growthRate = ((currentMonthRev - prevMonthRev) / prevMonthRev) * 100;
      }
    }

    res.json({
      success: true,
      kpis: {
        totalRevenue,
        totalSales: totalSalesQuantity,
        totalOrders,
        avgOrderValue,
        monthlyGrowthRate: growthRate,
        topSellingProduct: topProduct ? topProduct.product_name : 'N/A',
        topSellingProductRevenue: topProduct ? parseFloat(topProduct.revenue) : 0,
        bestPerformingRegion: topRegion ? topRegion.region : 'N/A',
        bestPerformingRegionRevenue: topRegion ? parseFloat(topRegion.revenue) : 0
      }
    });
  } catch (error) {
    console.error('Error calculating KPIs:', error);
    res.status(500).json({ message: 'Error calculating KPI analytics', error: error.message });
  }
};

// GET /api/analytics/charts - Retrieve data for charts
exports.getChartData = async (req, res) => {
  try {
    const { Sale } = getModels();
    const where = buildWhereClause(req.query);

    // 1. Revenue & Sales Trend (Monthly)
    const monthlyData = await Sale.findAll({
      where,
      attributes: [
        [fn('SUBSTR', col('order_date'), 1, 7), 'month'],
        [fn('SUM', col('total_amount')), 'revenue'],
        [fn('SUM', col('quantity')), 'salesCount'],
        [fn('COUNT', fn('DISTINCT', col('order_id'))), 'ordersCount']
      ],
      group: [literal('month')],
      order: [[literal('month'), 'ASC']],
      raw: true
    });

    const formattedTrend = monthlyData.map(d => ({
      name: d.month, // YYYY-MM
      revenue: parseFloat(d.revenue || 0),
      sales: parseInt(d.salesCount || 0, 10),
      orders: parseInt(d.ordersCount || 0, 10)
    }));

    // 2. Revenue by Product Category
    const categoryData = await Sale.findAll({
      where,
      attributes: [
        'category',
        [fn('SUM', col('total_amount')), 'value'],
        [fn('SUM', col('quantity')), 'quantity']
      ],
      group: ['category'],
      order: [[literal('value'), 'DESC']],
      raw: true
    });

    const formattedCategory = categoryData.map(c => ({
      name: c.category,
      value: parseFloat(c.value || 0),
      quantity: parseInt(c.quantity || 0, 10)
    }));

    // 3. Region-wise Sales Distribution
    const regionData = await Sale.findAll({
      where,
      attributes: [
        'region',
        [fn('SUM', col('total_amount')), 'revenue'],
        [fn('SUM', col('quantity')), 'sales']
      ],
      group: ['region'],
      order: [[literal('revenue'), 'DESC']],
      raw: true
    });

    const formattedRegion = regionData.map(r => ({
      name: r.region,
      revenue: parseFloat(r.revenue || 0),
      sales: parseInt(r.sales || 0, 10)
    }));

    // 4. Top 10 Products by Revenue (Horizontal Bar Chart)
    const topProducts = await Sale.findAll({
      where,
      attributes: [
        'product_name',
        [fn('SUM', col('total_amount')), 'revenue'],
        [fn('SUM', col('quantity')), 'sales']
      ],
      group: ['product_name'],
      order: [[literal('revenue'), 'DESC']],
      limit: 10,
      raw: true
    });

    const formattedProducts = topProducts.map(p => ({
      name: p.product_name,
      revenue: parseFloat(p.revenue || 0),
      sales: parseInt(p.sales || 0, 10)
    }));

    res.json({
      success: true,
      charts: {
        revenueTrend: formattedTrend,
        categoryRevenue: formattedCategory,
        regionSales: formattedRegion,
        topProducts: formattedProducts
      }
    });
  } catch (error) {
    console.error('Error fetching chart data:', error);
    res.status(500).json({ message: 'Error retrieving charts analytics', error: error.message });
  }
};

// GET /api/analytics/insights - Compute automated text-based business insights
exports.getInsights = async (req, res) => {
  try {
    const { Sale } = getModels();
    const where = buildWhereClause(req.query);

    // 1. Highest Revenue Month
    const topMonth = await Sale.findOne({
      where,
      attributes: [
        [fn('SUBSTR', col('order_date'), 1, 7), 'month'],
        [fn('SUM', col('total_amount')), 'revenue']
      ],
      group: [literal('month')],
      order: [[literal('revenue'), 'DESC']],
      limit: 1,
      raw: true
    });

    // 2. Best-performing Product Category
    const topCategory = await Sale.findOne({
      where,
      attributes: [
        'category',
        [fn('SUM', col('total_amount')), 'revenue']
      ],
      group: ['category'],
      order: [[literal('revenue'), 'DESC']],
      limit: 1,
      raw: true
    });

    // 3. Lowest-performing Region
    const bottomRegion = await Sale.findOne({
      where,
      attributes: [
        'region',
        [fn('SUM', col('total_amount')), 'revenue']
      ],
      group: ['region'],
      order: [[literal('revenue'), 'ASC']], // lowest
      limit: 1,
      raw: true
    });

    // 4. Top Customer Segment
    const topSegment = await Sale.findOne({
      where,
      attributes: [
        'customer_segment',
        [fn('SUM', col('total_amount')), 'revenue']
      ],
      group: ['customer_segment'],
      order: [[literal('revenue'), 'DESC']],
      limit: 1,
      raw: true
    });

    // 5. Overall Revenue Growth
    // Look at first month vs last month in range
    const monthlyRev = await Sale.findAll({
      where,
      attributes: [
        [fn('SUBSTR', col('order_date'), 1, 7), 'month'],
        [fn('SUM', col('total_amount')), 'revenue']
      ],
      group: [literal('month')],
      order: [[literal('month'), 'ASC']],
      raw: true
    });

    let overallGrowth = 0;
    if (monthlyRev.length >= 2) {
      const firstMonthRev = parseFloat(monthlyRev[0].revenue);
      const lastMonthRev = parseFloat(monthlyRev[monthlyRev.length - 1].revenue);
      if (firstMonthRev > 0) {
        overallGrowth = ((lastMonthRev - firstMonthRev) / firstMonthRev) * 100;
      }
    }

    const insights = [];

    if (topMonth) {
      insights.push({
        type: 'positive',
        title: 'Peak Sales Month',
        detail: `The highest revenue month recorded is ${topMonth.month} with total sales of $${parseFloat(topMonth.revenue).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}.`
      });
    }

    if (topCategory) {
      insights.push({
        type: 'star',
        title: 'Star Product Category',
        detail: `The category "${topCategory.category}" is your core revenue driver, yielding $${parseFloat(topCategory.revenue).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} in sales.`
      });
    }

    if (bottomRegion) {
      insights.push({
        type: 'warning',
        title: 'Underperforming Region',
        detail: `The region "${bottomRegion.region}" represents the lowest sales volume with $${parseFloat(bottomRegion.revenue).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}. It may require direct promotional campaigns.`
      });
    }

    if (topSegment) {
      insights.push({
        type: 'info',
        title: 'Primary Customer Base',
        detail: `The "${topSegment.customer_segment}" segment is the highest spender, contributing $${parseFloat(topSegment.revenue).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} to overall revenue.`
      });
    }

    if (monthlyRev.length >= 2) {
      const isPositive = overallGrowth >= 0;
      insights.push({
        type: isPositive ? 'growth-up' : 'growth-down',
        title: 'Revenue Trend Growth',
        detail: `Overall trend shows a revenue ${isPositive ? 'expansion' : 'contraction'} of ${overallGrowth.toFixed(1)}% comparing the first month (${monthlyRev[0].month}) to the latest month (${monthlyRev[monthlyRev.length - 1].month}) in the selected timeframe.`
      });
    }

    res.json({
      success: true,
      insights
    });
  } catch (error) {
    console.error('Error generating insights:', error);
    res.status(500).json({ message: 'Error generating automated business insights', error: error.message });
  }
};

// GET /api/analytics/filters - Retrieve unique lists of categories, regions, etc.
exports.getFilterOptions = async (req, res) => {
  try {
    const { Sale } = getModels();

    const categories = await Sale.findAll({
      attributes: [[fn('DISTINCT', col('category')), 'category']],
      order: [['category', 'ASC']],
      raw: true
    });

    const regions = await Sale.findAll({
      attributes: [[fn('DISTINCT', col('region')), 'region']],
      order: [['region', 'ASC']],
      raw: true
    });

    const segments = await Sale.findAll({
      attributes: [[fn('DISTINCT', col('customer_segment')), 'customer_segment']],
      order: [['customer_segment', 'ASC']],
      raw: true
    });

    const reps = await Sale.findAll({
      attributes: [[fn('DISTINCT', col('sales_rep')), 'sales_rep']],
      order: [['sales_rep', 'ASC']],
      raw: true
    });

    const bounds = await Sale.findOne({
      attributes: [
        [fn('MIN', col('order_date')), 'minDate'],
        [fn('MAX', col('order_date')), 'maxDate']
      ],
      raw: true
    });

    res.json({
      success: true,
      filters: {
        categories: categories.map(c => c.category).filter(Boolean),
        regions: regions.map(r => r.region).filter(Boolean),
        customerSegments: segments.map(s => s.customer_segment).filter(Boolean),
        salesReps: reps.map(r => r.sales_rep).filter(Boolean),
        minDate: bounds ? bounds.minDate : null,
        maxDate: bounds ? bounds.maxDate : null
      }
    });
  } catch (error) {
    console.error('Error fetching filter lists:', error);
    res.status(500).json({ message: 'Error retrieving dynamic filters options', error: error.message });
  }
};
