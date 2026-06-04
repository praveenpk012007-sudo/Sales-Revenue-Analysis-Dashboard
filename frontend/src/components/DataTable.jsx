import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Download, ChevronLeft, ChevronRight, ArrowUpDown } from 'lucide-react';

export default function DataTable({ filters, refreshTrigger }) {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    totalItems: 0,
    totalPages: 1,
    currentPage: 1,
    limit: 10
  });

  const [sortField, setSortField] = useState('order_date');
  const [sortDirection, setSortDirection] = useState('DESC');

  useEffect(() => {
    fetchSales();
  }, [pagination.currentPage, pagination.limit, sortField, sortDirection, filters, refreshTrigger]);

  // Reset to first page when filters change
  useEffect(() => {
    setPagination(prev => ({ ...prev, currentPage: 1 }));
  }, [filters]);

  const fetchSales = async () => {
    try {
      setLoading(true);
      const params = {
        page: pagination.currentPage,
        limit: pagination.limit,
        sortBy: sortField,
        sortOrder: sortDirection,
        ...filters
      };
      
      const res = await api.get('/sales', { params });
      if (res.data.success) {
        setSales(res.data.data);
        setPagination(prev => ({
          ...prev,
          totalPages: res.data.pagination.totalPages,
          totalItems: res.data.pagination.totalItems
        }));
      }
    } catch (error) {
      console.error('Failed to fetch sales records:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(prev => (prev === 'ASC' ? 'DESC' : 'ASC'));
    } else {
      setSortField(field);
      setSortDirection('ASC');
    }
  };

  const handleExport = async () => {
    try {
      setLoading(true);
      // Fetch all filtered records for export (limit is set high to capture everything matching)
      const params = {
        page: 1,
        limit: 100000,
        sortBy: sortField,
        sortOrder: sortDirection,
        ...filters
      };
      
      const res = await api.get('/sales', { params });
      if (res.data.success && res.data.data.length > 0) {
        const dataToExport = res.data.data;
        const headers = [
          'Order ID', 'Order Date', 'Customer Name', 'Product Name', 
          'Category', 'Region', 'Quantity', 'Unit Price', 'Total Amount', 
          'Customer Segment', 'Sales Rep'
        ];
        
        const csvRows = [headers.join(',')];
        
        dataToExport.forEach(item => {
          const row = [
            item.order_id,
            item.order_date,
            item.customer_name,
            item.product_name,
            item.category,
            item.region,
            item.quantity,
            item.unit_price,
            item.total_amount,
            item.customer_segment || 'Consumer',
            item.sales_rep || 'Representative'
          ];
          
          csvRows.push(row.map(val => {
            const valStr = String(val === null || val === undefined ? '' : val);
            if (valStr.includes(',') || valStr.includes('"') || valStr.includes('\n')) {
              return `"${valStr.replace(/"/g, '""')}"`;
            }
            return valStr;
          }).join(','));
        });
        
        const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `sales_export_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        alert('No data available to export.');
      }
    } catch (error) {
      console.error('Failed to export data:', error);
      alert('Error during data export.');
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.totalPages) {
      setPagination(prev => ({ ...prev, currentPage: newPage }));
    }
  };

  const handleLimitChange = (e) => {
    const newLimit = parseInt(e.target.value, 10);
    setPagination(prev => ({ ...prev, limit: newLimit, currentPage: 1 }));
  };

  return (
    <div className="glass-card animated-item" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-primary)' }}>Detailed Transactions</h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
            Showing {sales.length} of {pagination.totalItems} entries
          </p>
        </div>
        
        <button onClick={handleExport} className="btn btn-success" style={{ gap: '0.5rem', padding: '0.5rem 1rem', fontSize: '0.85rem' }} disabled={loading}>
          <Download size={16} />
          <span>Export filtered to CSV</span>
        </button>
      </div>

      {/* Main Table grid */}
      <div className="table-container">
        {loading && sales.length === 0 ? (
          <div style={{ padding: '4rem', display: 'flex', justifyContent: 'center', alignItems: 'center', background: 'var(--bg-secondary)' }}>
            <div className="loading-spinner"></div>
          </div>
        ) : sales.length === 0 ? (
          <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)', background: 'var(--bg-secondary)', fontSize: '0.9rem' }}>
            No sales data matches the active filter configuration.
          </div>
        ) : (
          <table className="custom-table">
            <thead>
              <tr>
                <th onClick={() => handleSort('order_id')}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <span>Order ID</span>
                    <ArrowUpDown size={12} />
                  </div>
                </th>
                <th onClick={() => handleSort('order_date')}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <span>Date</span>
                    <ArrowUpDown size={12} />
                  </div>
                </th>
                <th onClick={() => handleSort('customer_name')}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <span>Customer</span>
                    <ArrowUpDown size={12} />
                  </div>
                </th>
                <th onClick={() => handleSort('product_name')}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <span>Product Name</span>
                    <ArrowUpDown size={12} />
                  </div>
                </th>
                <th onClick={() => handleSort('category')}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <span>Category</span>
                    <ArrowUpDown size={12} />
                  </div>
                </th>
                <th onClick={() => handleSort('region')}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <span>Region</span>
                    <ArrowUpDown size={12} />
                  </div>
                </th>
                <th onClick={() => handleSort('quantity')} style={{ textAlign: 'right' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.25rem' }}>
                    <span>Qty</span>
                    <ArrowUpDown size={12} />
                  </div>
                </th>
                <th onClick={() => handleSort('unit_price')} style={{ textAlign: 'right' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.25rem' }}>
                    <span>Price</span>
                    <ArrowUpDown size={12} />
                  </div>
                </th>
                <th onClick={() => handleSort('total_amount')} style={{ textAlign: 'right' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.25rem' }}>
                    <span>Total</span>
                    <ArrowUpDown size={12} />
                  </div>
                </th>
              </tr>
            </thead>
            <tbody>
              {sales.map((sale) => (
                <tr key={sale.id}>
                  <td style={{ fontWeight: 600, color: 'var(--primary)' }}>{sale.order_id}</td>
                  <td>{sale.order_date}</td>
                  <td>{sale.customer_name}</td>
                  <td>{sale.product_name}</td>
                  <td>
                    <span className="badge badge-success" style={{ background: 'var(--primary-light)', color: 'var(--primary)', fontWeight: 500 }}>
                      {sale.category}
                    </span>
                  </td>
                  <td>{sale.region}</td>
                  <td style={{ textAlign: 'right' }}>{sale.quantity}</td>
                  <td style={{ textAlign: 'right' }}>${parseFloat(sale.unit_price).toFixed(2)}</td>
                  <td style={{ textAlign: 'right', fontWeight: 600 }}>${parseFloat(sale.total_amount).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination Controls */}
      {sales.length > 0 && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span>Rows per page:</span>
            <select
              value={pagination.limit}
              onChange={handleLimitChange}
              className="form-control"
              style={{ padding: '0.25rem 0.5rem', width: '70px', height: 'auto' }}
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <button
              onClick={() => handlePageChange(pagination.currentPage - 1)}
              disabled={pagination.currentPage === 1 || loading}
              className="btn btn-secondary"
              style={{ padding: '0.375rem', width: '32px', height: '32px', borderRadius: '50%' }}
            >
              <ChevronLeft size={16} />
            </button>
            <span>
              Page <strong>{pagination.currentPage}</strong> of <strong>{pagination.totalPages}</strong>
            </span>
            <button
              onClick={() => handlePageChange(pagination.currentPage + 1)}
              disabled={pagination.currentPage === pagination.totalPages || loading}
              className="btn btn-secondary"
              style={{ padding: '0.375rem', width: '32px', height: '32px', borderRadius: '50%' }}
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
