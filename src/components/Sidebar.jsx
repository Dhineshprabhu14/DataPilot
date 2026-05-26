import React from 'react';
import { LayoutDashboard, Table, BarChart3, Sun, Moon, Database, Compass } from 'lucide-react';

export default function Sidebar({ 
  activeTab, 
  setActiveTab, 
  theme, 
  toggleTheme, 
  activeFile, 
  rowCount, 
  colCount,
  onReset
}) {
  const tabs = [
    { id: 'table', name: 'Dataset Preview', icon: Table },
    { id: 'visualize', name: 'Visualization Lab', icon: BarChart3 }
  ];

  return (
    <aside className="sidebar-container glass-panel animate-fade-in" style={{
      width: '260px',
      height: '100vh',
      position: 'fixed',
      top: '0',
      left: '0',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      padding: '1.5rem',
      zIndex: 100,
      borderRadius: '0',
      borderRight: '1px solid rgba(99, 102, 241, 0.18)'
    }}>
      {/* Top Section */}
      <div>
        {/* Brand Logo */}
        <div 
          onClick={onReset}
          className="brand-logo" 
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            marginBottom: '2.5rem',
            cursor: 'pointer',
            padding: '0.25rem'
          }}
        >
          <div style={{
            background: 'linear-gradient(135deg, var(--accent-primary) 0%, var(--accent-secondary) 100%)',
            width: '38px',
            height: '38px',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 12px var(--accent-glow)'
          }}>
            <Compass size={20} color="white" />
          </div>
          <span style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 800,
            fontSize: '1.4rem',
            background: 'linear-gradient(to right, var(--text-primary), var(--text-secondary))',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            letterSpacing: '-0.02em'
          }}>
            DataPilot
          </span>
        </div>

        {/* Navigation Menu */}
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`glass-panel-interactive`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.85rem',
                  width: '100%',
                  padding: '0.85rem 1.15rem',
                  background: isActive ? 'linear-gradient(135deg, rgba(99, 102, 241, 0.15) 0%, rgba(79, 70, 229, 0.08) 100%)' : 'transparent',
                  border: isActive ? '1px solid rgba(99, 102, 241, 0.3)' : '1px solid transparent',
                  borderRadius: '12px',
                  color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                  textAlign: 'left',
                  cursor: 'pointer',
                  fontWeight: isActive ? 600 : 500,
                  fontSize: '0.9rem',
                  outline: 'none',
                  transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
                }}
              >
                <Icon size={18} style={{ color: isActive ? 'var(--accent-primary)' : 'inherit' }} />
                {tab.name}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Section */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {/* Active Dataset Status Widget */}
        {activeFile && (
          <div className="glass-panel" style={{
            padding: '1rem',
            background: 'var(--card-sub-bg)',
            borderRadius: '12px',
            border: '1px solid var(--glass-border)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <Database size={14} style={{ color: 'var(--accent-primary)' }} />
              <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Active Dataset
              </span>
            </div>
            <div style={{ 
              fontSize: '0.85rem', 
              fontWeight: 600, 
              color: 'var(--text-primary)',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              marginBottom: '0.5rem'
            }}>
              {activeFile.name}
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <span className="badge" style={{ fontSize: '0.7rem' }}>{rowCount.toLocaleString()} Rows</span>
              <span className="badge" style={{ fontSize: '0.7rem' }}>{colCount} Cols</span>
            </div>
          </div>
        )}

        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          className="glass-panel-interactive"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.75rem',
            width: '100%',
            padding: '0.85rem',
            background: 'var(--card-sub-bg)',
            border: '1px solid var(--glass-border)',
            borderRadius: '12px',
            color: 'var(--text-primary)',
            fontSize: '0.9rem',
            fontWeight: 600,
            cursor: 'pointer',
            outline: 'none'
          }}
        >
          {theme === 'dark' ? (
            <>
              <Sun size={18} style={{ color: '#fbbf24' }} />
              <span>Light Theme</span>
            </>
          ) : (
            <>
              <Moon size={18} style={{ color: '#6366f1' }} />
              <span>Dark Theme</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
