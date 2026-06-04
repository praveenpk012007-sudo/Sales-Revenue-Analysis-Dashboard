import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Filter, RotateCcw, Calendar, MapPin, Tag, Users, Search } from 'lucide-react';

export default function Filters({ filters, setFilters, onRefresh }) {
  const [options, setOptions] = useState({
    categories: [],
    regions: [],
    customerSegments: [],
    salesReps: [],
    minDate: '',
    maxDate: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchFilterOptions();
  }, [onRefresh]); // Refetch if new files are uploaded

  const fetchFilterOptions = async () => {
    try {
      setLoading(true);
      const res = await api.get('/analytics/filters');
      if (res.data.success) {
        setOptions(res.data.filters);
        
        // If filters dates are empty, initialize them with backend bounds
        setFilters(prev => ({
          ...prev,
          startDate: prev.startDate || res.data.filters.minDate || '',
          endDate: prev.endDate || res.data.filters.maxDate || ''
        }));
      }
    } catch (error) {
      console.error('Failed to load filter options:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFilters(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const resetFilters = () => {
    setFilters({
      startDate: options.minDate || '',
      endDate: options.maxDate || '',
      category: '',
      region: '',
      customerSegment: '',
      salesRep: '',
      search: ''
    });
  };

  return (
    <div className="glass-card animated-item" style={{ padding: '1.25rem 1.5rem', marginBottom: '2rem', zIndex: 5 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600 }}>
          <Filter size={18} style={{ color: 'var(--primary)' }} />
          <span>Interactive Slicers & Filters</span>
        </div>
        <button onClick={resetFilters} className="btn btn-secondary" style={{ padding: '0.375rem 0.75rem', fontSize: '0.8rem', gap: '0.375rem' }}>
          <RotateCcw size={12} />
          <span>Reset Filters</span>
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
        {/* Search Slicer */}
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <Search size={14} />
            <span>Search Query</span>
          </label>
          <input
            type="text"
            className="form-control"
            placeholder="ID, Customer, Item..."
            value={filters.search}
            onChange={(e) => handleInputChange('search', e.target.value)}
            style={{ padding: '0.5rem 0.75rem' }}
          />
        </div>

        {/* Date Filters */}
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <Calendar size={14} />
            <span>Start Date</span>
          </label>
          <input
            type="date"
            className="form-control"
            value={filters.startDate}
            min={options.minDate}
            max={options.maxDate}
            onChange={(e) => handleInputChange('startDate', e.target.value)}
            style={{ padding: '0.5rem 0.75rem' }}
          />
        </div>

        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <Calendar size={14} />
            <span>End Date</span>
          </label>
          <input
            type="date"
            className="form-control"
            value={filters.endDate}
            min={options.minDate}
            max={options.maxDate}
            onChange={(e) => handleInputChange('endDate', e.target.value)}
            style={{ padding: '0.5rem 0.75rem' }}
          />
        </div>

        {/* Product Category Filter */}
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <Tag size={14} />
            <span>Product Category</span>
          </label>
          <select
            className="form-control"
            value={filters.category}
            onChange={(e) => handleInputChange('category', e.target.value)}
            style={{ padding: '0.5rem 0.75rem' }}
          >
            <option value="">All Categories</option>
            {options.categories.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        {/* Region Filter */}
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <MapPin size={14} />
            <span>Region</span>
          </label>
          <select
            className="form-control"
            value={filters.region}
            onChange={(e) => handleInputChange('region', e.target.value)}
            style={{ padding: '0.5rem 0.75rem' }}
          >
            <option value="">All Regions</option>
            {options.regions.map((reg) => (
              <option key={reg} value={reg}>{reg}</option>
            ))}
          </select>
        </div>

        {/* Customer Segment Filter */}
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <Users size={14} />
            <span>Customer Segment</span>
          </label>
          <select
            className="form-control"
            value={filters.customerSegment}
            onChange={(e) => handleInputChange('customerSegment', e.target.value)}
            style={{ padding: '0.5rem 0.75rem' }}
          >
            <option value="">All Segments</option>
            {options.customerSegments.map((seg) => (
              <option key={seg} value={seg}>{seg}</option>
            ))}
          </select>
        </div>

        {/* Sales Rep Filter */}
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <Users size={14} />
            <span>Sales Representative</span>
          </label>
          <select
            className="form-control"
            value={filters.salesRep}
            onChange={(e) => handleInputChange('salesRep', e.target.value)}
            style={{ padding: '0.5rem 0.75rem' }}
          >
            <option value="">All Sales Reps</option>
            {options.salesReps.map((rep) => (
              <option key={rep} value={rep}>{rep}</option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
