import React from 'react';
import {
  ResponsiveContainer,
  LineChart, Line,
  BarChart, Bar,
  PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend
} from 'recharts';

const COLORS = [
  '#6366f1', // Indigo
  '#10b981', // Emerald
  '#f59e0b', // Amber
  '#3b82f6', // Blue
  '#a855f7', // Purple
  '#ec4899', // Pink
  '#14b8a6'  // Teal
];

// Theme-aware custom tooltip
const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: 'var(--bg-secondary)',
        border: '1px solid var(--border-color)',
        padding: '0.75rem 1rem',
        borderRadius: 'var(--radius-sm)',
        boxShadow: 'var(--shadow-md)',
        fontSize: '0.8rem'
      }}>
        <p style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>{label}</p>
        {payload.map((entry, index) => {
          const val = entry.value;
          const formatted = entry.name.toLowerCase().includes('revenue') || entry.name.toLowerCase().includes('price') || entry.name.toLowerCase().includes('value')
            ? new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val)
            : new Intl.NumberFormat('en-US').format(val);
            
          return (
            <p key={index} style={{ color: entry.stroke || entry.fill || 'var(--text-primary)', margin: '0.125rem 0' }}>
              {entry.name}: {formatted}
            </p>
          );
        })}
      </div>
    );
  }
  return null;
};

export default function Charts({ data, loading }) {
  const { revenueTrend = [], categoryRevenue = [], regionSales = [], topProducts = [] } = data;

  const renderEmptyState = (text) => (
    <div style={{
      height: '100%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: 'var(--text-muted)',
      fontSize: '0.875rem',
      padding: '2rem 0'
    }}>
      {text}
    </div>
  );

  return (
    <div className="charts-grid">
      {/* 1. Revenue Trend Line Chart */}
      <div className="glass-card animated-item" style={{ padding: '1.5rem', height: '360px', display: 'flex', flexDirection: 'column' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1.25rem', color: 'var(--text-primary)' }}>
          Revenue Trend (Line Chart)
        </h3>
        <div style={{ flex: 1, minHeight: 0 }}>
          {loading ? (
            <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div className="loading-spinner"></div>
            </div>
          ) : revenueTrend.length === 0 ? (
            renderEmptyState('No historical revenue data found')
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={revenueTrend} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} tickFormatter={(v) => `$${v >= 1000 ? (v / 1000) + 'k' : v}`} />
                <Tooltip content={<CustomTooltip />} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 11, paddingTop: 10 }} />
                <Line name="Monthly Revenue" type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* 2. Monthly Sales Performance Bar Chart */}
      <div className="glass-card animated-item" style={{ padding: '1.5rem', height: '360px', display: 'flex', flexDirection: 'column' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1.25rem', color: 'var(--text-primary)' }}>
          Monthly Sales Volume (Bar Chart)
        </h3>
        <div style={{ flex: 1, minHeight: 0 }}>
          {loading ? (
            <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div className="loading-spinner"></div>
            </div>
          ) : revenueTrend.length === 0 ? (
            renderEmptyState('No sales volume data found')
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueTrend} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 11, paddingTop: 10 }} />
                <Bar name="Units Sold" dataKey="sales" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* 3. Revenue by Product Category Pie Chart */}
      <div className="glass-card animated-item" style={{ padding: '1.5rem', height: '360px', display: 'flex', flexDirection: 'column' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1.25rem', color: 'var(--text-primary)' }}>
          Revenue by Product Category (Pie Chart)
        </h3>
        <div style={{ flex: 1, minHeight: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {loading ? (
            <div className="loading-spinner"></div>
          ) : categoryRevenue.length === 0 ? (
            renderEmptyState('No product categories found')
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryRevenue}
                  cx="50%"
                  cy="45%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={3}
                  dataKey="value"
                  nameKey="name"
                >
                  {categoryRevenue.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend verticalAlign="bottom" align="center" iconType="circle" wrapperStyle={{ fontSize: 11, bottom: 0 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* 4. Region-wise Sales Distribution Bar Chart */}
      <div className="glass-card animated-item" style={{ padding: '1.5rem', height: '360px', display: 'flex', flexDirection: 'column' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1.25rem', color: 'var(--text-primary)' }}>
          Region-wise Sales Distribution (Bar Chart)
        </h3>
        <div style={{ flex: 1, minHeight: 0 }}>
          {loading ? (
            <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div className="loading-spinner"></div>
            </div>
          ) : regionSales.length === 0 ? (
            renderEmptyState('No regional distribution data found')
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={regionSales} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} tickFormatter={(v) => `$${v >= 1000 ? (v / 1000) + 'k' : v}`} />
                <Tooltip content={<CustomTooltip />} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 11, paddingTop: 10 }} />
                <Bar name="Revenue" dataKey="revenue" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* 5. Top 10 Products by Revenue (Horizontal Bar Chart) */}
      <div className="glass-card animated-item" style={{ padding: '1.5rem', height: '420px', display: 'flex', flexDirection: 'column', gridColumn: 'span 2' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1.25rem', color: 'var(--text-primary)' }}>
          Top 10 Products by Revenue (Horizontal Bar Chart)
        </h3>
        <div style={{ flex: 1, minHeight: 0 }}>
          {loading ? (
            <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div className="loading-spinner"></div>
            </div>
          ) : topProducts.length === 0 ? (
            renderEmptyState('No top products data found')
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={topProducts}
                layout="vertical"
                margin={{ top: 5, right: 30, left: 60, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" horizontal={true} vertical={false} />
                <XAxis type="number" stroke="var(--text-muted)" fontSize={11} tickLine={false} tickFormatter={(v) => `$${v >= 1000 ? (v / 1000) + 'k' : v}`} />
                <YAxis type="category" dataKey="name" stroke="var(--text-muted)" fontSize={11} tickLine={false} width={100} />
                <Tooltip content={<CustomTooltip />} />
                <Bar name="Total Revenue" dataKey="revenue" fill="#a855f7" radius={[0, 4, 4, 0]}>
                  {topProducts.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
