import React from 'react';
import { LayoutDashboard, Database, Upload, LogOut, ShieldCheck } from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab, user, onLogout }) {
  const menuItems = [
    { id: 'dashboard', name: 'Executive Dashboard', icon: LayoutDashboard },
    { id: 'data', name: 'Detailed Data Table', icon: Database },
    { id: 'upload', name: 'File Import Center', icon: Upload }
  ];

  return (
    <aside className="glass-card" style={{
      width: '280px',
      borderRadius: '0',
      borderLeft: 'none',
      borderTop: 'none',
      borderBottom: 'none',
      display: 'flex',
      flexDirection: 'column',
      minHeight: '100vh',
      zIndex: 10
    }}>
      {/* Brand Header */}
      <div style={{
        padding: '2rem 1.5rem',
        borderBottom: '1px solid var(--border-color)',
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem'
      }}>
        <div style={{
          background: 'var(--grad-primary)',
          color: 'white',
          padding: '0.5rem',
          borderRadius: 'var(--radius-sm)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <LayoutDashboard size={22} />
        </div>
        <div>
          <h2 style={{
            fontFamily: 'var(--font-display)',
            fontSize: '1.25rem',
            fontWeight: 700,
            letterSpacing: '-0.025em'
          }}>Antigravity</h2>
          <span style={{
            fontSize: '0.675rem',
            fontWeight: 600,
            textTransform: 'uppercase',
            color: 'var(--primary)',
            letterSpacing: '0.05em'
          }}>Analytics Suite</span>
        </div>
      </div>

      {/* Navigation List */}
      <nav style={{ flex: 1, padding: '1.5rem 1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: '0.875rem',
                padding: '0.875rem 1rem',
                background: isActive ? 'var(--grad-primary)' : 'transparent',
                color: isActive ? 'white' : 'var(--text-secondary)',
                border: 'none',
                borderRadius: 'var(--radius-sm)',
                cursor: 'pointer',
                fontWeight: isActive ? 600 : 500,
                textAlign: 'left',
                transition: 'all var(--transition-fast)'
              }}
            >
              <Icon size={18} />
              <span style={{ fontSize: '0.9rem' }}>{item.name}</span>
            </button>
          );
        })}
      </nav>

      {/* User Info & Footer */}
      <div style={{
        padding: '1.5rem',
        borderTop: '1px solid var(--border-color)',
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
        background: 'var(--bg-tertiary)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            background: 'var(--primary)',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 700,
            fontSize: '1rem',
            fontFamily: 'var(--font-display)'
          }}>
            {user?.username?.substring(0, 2).toUpperCase() || 'AD'}
          </div>
          <div style={{ overflow: 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <span style={{ fontWeight: 600, fontSize: '0.875rem', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                {user?.username || 'Admin'}
              </span>
              <ShieldCheck size={14} style={{ color: 'var(--primary)', flexShrink: 0 }} />
            </div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', textTransform: 'capitalize' }}>
              {user?.role || 'Administrator'}
            </span>
          </div>
        </div>

        <button
          onClick={onLogout}
          className="btn btn-secondary"
          style={{
            width: '100%',
            padding: '0.5rem',
            fontSize: '0.8rem',
            gap: '0.5rem'
          }}
        >
          <LogOut size={14} />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
