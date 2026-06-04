import React from 'react';
import { DollarSign, ShoppingCart, Percent, Award, Globe, FileText, ArrowUpRight, ArrowDownRight } from 'lucide-react';

export default function KpiCards({ kpis, loading }) {
  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(val);
  };

  const formatPercent = (val) => {
    const formatted = parseFloat(val).toFixed(1);
    return `${formatted >= 0 ? '+' : ''}${formatted}%`;
  };

  const cards = [
    {
      title: 'Total Revenue',
      value: formatCurrency(kpis.totalRevenue),
      icon: DollarSign,
      color: 'var(--primary)',
      gradient: 'var(--primary-light)',
      subtext: 'Gross turnover in period'
    },
    {
      title: 'Total Sales (Qty)',
      value: new Intl.NumberFormat('en-US').format(kpis.totalSales),
      icon: ShoppingCart,
      color: 'var(--success)',
      gradient: 'var(--success-light)',
      subtext: 'Units sold in period'
    },
    {
      title: 'Total Orders',
      value: new Intl.NumberFormat('en-US').format(kpis.totalOrders),
      icon: FileText,
      color: 'var(--grad-info)',
      gradient: 'rgba(59, 130, 246, 0.15)',
      subtext: 'Transaction order volume'
    },
    {
      title: 'Average Order Value',
      value: formatCurrency(kpis.avgOrderValue),
      icon: DollarSign,
      color: 'var(--warning)',
      gradient: 'var(--warning-light)',
      subtext: 'Average purchase basket'
    },
    {
      title: 'Monthly Growth Rate',
      value: formatPercent(kpis.monthlyGrowthRate),
      icon: Percent,
      color: kpis.monthlyGrowthRate >= 0 ? 'var(--success)' : 'var(--danger)',
      gradient: kpis.monthlyGrowthRate >= 0 ? 'var(--success-light)' : 'var(--danger-light)',
      subtext: 'Last month vs previous',
      badge: true,
      positive: kpis.monthlyGrowthRate >= 0
    },
    {
      title: 'Top Product',
      value: kpis.topSellingProduct,
      icon: Award,
      color: 'var(--primary)',
      gradient: 'rgba(124, 58, 237, 0.15)',
      subtext: `Total: ${formatCurrency(kpis.topSellingProductRevenue || 0)}`
    },
    {
      title: 'Best Performing Region',
      value: kpis.bestPerformingRegion,
      icon: Globe,
      color: 'var(--success)',
      gradient: 'rgba(16, 185, 129, 0.15)',
      subtext: `Total: ${formatCurrency(kpis.bestPerformingRegionRevenue || 0)}`
    }
  ];

  return (
    <div className="dashboard-grid">
      {cards.map((card, i) => {
        const Icon = card.icon;
        return (
          <div
            key={i}
            className="glass-card animated-item"
            style={{
              padding: '1.5rem',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              animationDelay: `${i * 0.05}s`
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                {card.title}
              </span>
              <div style={{
                background: card.gradient,
                color: card.color,
                padding: '0.5rem',
                borderRadius: 'var(--radius-sm)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Icon size={18} />
              </div>
            </div>

            {loading ? (
              <div style={{ height: '2rem', display: 'flex', alignItems: 'center' }}>
                <div className="loading-spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }}></div>
              </div>
            ) : (
              <div>
                <h3 style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.5rem',
                  fontWeight: 700,
                  color: 'var(--text-primary)',
                  marginBottom: '0.25rem',
                  whiteSpace: 'nowrap',
                  textOverflow: 'ellipsis',
                  overflow: 'hidden'
                }}>
                  {card.value}
                </h3>
                <span style={{
                  fontSize: '0.75rem',
                  color: 'var(--text-muted)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.25rem'
                }}>
                  {card.badge && (
                    <span style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      color: card.positive ? 'var(--success)' : 'var(--danger)',
                      fontWeight: 700
                    }}>
                      {card.positive ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                    </span>
                  )}
                  {card.subtext}
                </span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
