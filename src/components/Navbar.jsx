import React from 'react';
import { Compass, LogOut, BarChart2, Activity } from 'lucide-react';

export default function Navbar({ activeTab, activeFile, onReset, rowCount }) {
  const getTabTitle = () => {
    switch (activeTab) {
      case 'dashboard':
        return 'Overview Dashboard';
      case 'table':
        return 'Dataset Preview Grid';
      case 'visualize':
        return 'Visualization Lab';
      default:
        return 'Workspace';
    }
  };

  return (
    <header className="glass-panel animate-fade-in" style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '1rem 1.5rem',
      borderRadius: '16px',
      marginBottom: '1.5rem',
      background: 'var(--glass-bg)',
      border: '1px solid var(--glass-border)'
    }}>
      {/* Left Title / Branding */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        {/* Mobile Logo (only visible on mobile via media query/styles) */}
        <div className="mobile-logo-wrapper" style={{ display: 'none', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{
            background: 'linear-gradient(135deg, var(--accent-primary) 0%, var(--accent-secondary) 100%)',
            width: '32px',
            height: '32px',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Compass size={16} color="white" />
          </div>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.1rem' }}>
            DataPilot
          </span>
        </div>

        <h1 style={{
          fontFamily: 'var(--font-display)',
          fontSize: '1.25rem',
          fontWeight: 700,
          color: 'var(--text-primary)',
          letterSpacing: '-0.01em'
        }}>
          {getTabTitle()}
        </h1>
      </div>

      {/* Right User Actions / Stats */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        {activeFile && (
          <button 
            onClick={onReset}
            className="glass-btn" 
            style={{
              padding: '0.5rem 0.85rem',
              fontSize: '0.8rem',
              borderRadius: '10px',
              background: 'rgba(239, 68, 68, 0.08)',
              border: '1px solid rgba(239, 68, 68, 0.2)',
              color: 'var(--accent-danger)'
            }}
          >
            <LogOut size={14} />
            <span>Unload File</span>
          </button>
        )}
        
        {/* User Mode Badge with proper icon */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          padding: '0.45rem 0.85rem',
          borderRadius: '10px',
          background: 'linear-gradient(135deg, rgba(129, 140, 248, 0.08) 0%, rgba(6, 182, 212, 0.05) 100%)',
          border: '1px solid rgba(129, 140, 248, 0.25)'
        }}>
          <div style={{
            width: '26px',
            height: '26px',
            borderRadius: '8px',
            background: 'linear-gradient(135deg, var(--chart-cyan) 0%, var(--accent-primary) 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 10px rgba(6, 182, 212, 0.4)'
          }}>
            <Activity size={14} color="white" strokeWidth={2.5} />
          </div>
          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
            Analyst Mode
          </span>
        </div>
      </div>
    </header>
  );
}
