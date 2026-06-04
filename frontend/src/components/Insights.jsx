import React from 'react';
import { TrendingUp, TrendingDown, Trophy, AlertTriangle, Info, Lightbulb } from 'lucide-react';

const iconMap = {
  'positive': { icon: TrendingUp, color: 'var(--success)', bg: 'var(--success-light)' },
  'star': { icon: Trophy, color: 'var(--warning)', bg: 'var(--warning-light)' },
  'warning': { icon: AlertTriangle, color: 'var(--danger)', bg: 'var(--danger-light)' },
  'info': { icon: Info, color: '#3b82f6', bg: 'rgba(59, 130, 246, 0.15)' },
  'growth-up': { icon: TrendingUp, color: 'var(--success)', bg: 'var(--success-light)' },
  'growth-down': { icon: TrendingDown, color: 'var(--danger)', bg: 'var(--danger-light)' }
};

export default function Insights({ insights, loading }) {
  const renderEmptyState = () => (
    <div style={{
      textAlign: 'center',
      padding: '2.5rem 1.5rem',
      color: 'var(--text-muted)',
      fontSize: '0.85rem',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '0.75rem'
    }}>
      <Lightbulb size={24} style={{ color: 'var(--text-muted)' }} />
      <span>Upload some transaction sheets to generate executive business intelligence insights.</span>
    </div>
  );

  return (
    <div className="glass-card animated-item" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
        <Lightbulb size={18} style={{ color: 'var(--warning)' }} />
        <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-primary)' }}>Automated Business Insights</h3>
      </div>

      {loading ? (
        <div style={{ padding: '2rem', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <div className="loading-spinner"></div>
        </div>
      ) : !insights || insights.length === 0 ? (
        renderEmptyState()
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
          {insights.map((insight, index) => {
            const mapped = iconMap[insight.type] || iconMap['info'];
            const Icon = mapped.icon;

            return (
              <div
                key={index}
                className="animated-item"
                style={{
                  display: 'flex',
                  gap: '1rem',
                  padding: '1.25rem',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-tertiary)',
                  borderLeft: `4px solid ${mapped.color}`,
                  animationDelay: `${index * 0.08}s`,
                  boxShadow: 'var(--shadow-sm)'
                }}
              >
                <div style={{
                  background: mapped.bg,
                  color: mapped.color,
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.05)'
                }}>
                  <Icon size={16} />
                </div>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <h4 style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                    {insight.title}
                  </h4>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: '1.45' }}>
                    {insight.detail}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
