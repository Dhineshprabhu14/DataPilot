import React from 'react';
import { Compass, Upload, FileSpreadsheet, BarChart3, ShieldCheck, Zap, Database } from 'lucide-react';

export default function LandingPage({ onUploadClick, onLoadDemoData }) {
  const features = [
    {
      icon: Zap,
      title: 'Instant Visualizations',
      desc: 'Generate interactive Line, Bar, Pie, Scatter, Histogram, and Area charts in under 3 seconds.',
      color: 'var(--chart-cyan)'
    },
    {
      icon: ShieldCheck,
      title: '100% Client-Side Privacy',
      desc: 'Your spreadsheets are parsed directly inside your browser. No files are ever sent to any server.',
      color: 'var(--accent-success)'
    },
    {
      icon: Database,
      title: 'Automatic Column Detection',
      desc: 'Automatically classifies inputs as Categorical or Numerical and prepares perfect aggregations.',
      color: 'var(--chart-purple)'
    },
    {
      icon: FileSpreadsheet,
      title: 'Excel & CSV Support',
      desc: 'Supports standard .xlsx, .xls, .csv, and .tsv spreadsheet file formats natively.',
      color: 'var(--chart-amber)'
    }
  ];

  return (
    <div className="animate-fade-in" style={{
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '4rem 2rem 6rem 2rem',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      minHeight: '100vh',
      justifyContent: 'center',
      position: 'relative'
    }}>
      {/* Decorative Blur Orbs */}
      <div style={{
        position: 'absolute',
        top: '10%',
        left: '20%',
        width: '300px',
        height: '300px',
        background: 'radial-gradient(circle, rgba(99, 102, 241, 0.15) 0%, transparent 70%)',
        filter: 'blur(40px)',
        zIndex: 0,
        pointerEvents: 'none'
      }} />
      <div style={{
        position: 'absolute',
        bottom: '20%',
        right: '15%',
        width: '350px',
        height: '350px',
        background: 'radial-gradient(circle, rgba(6, 182, 212, 0.12) 0%, transparent 70%)',
        filter: 'blur(55px)',
        zIndex: 0,
        pointerEvents: 'none'
      }} />

      {/* Brand Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        marginBottom: '3rem',
        zIndex: 1
      }}>
        <div style={{
          background: 'linear-gradient(135deg, var(--accent-primary) 0%, var(--accent-secondary) 100%)',
          width: '42px',
          height: '42px',
          borderRadius: '12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 14px var(--accent-glow)'
        }}>
          <Compass size={22} color="white" />
        </div>
        <span style={{
          fontFamily: 'var(--font-display)',
          fontWeight: 800,
          fontSize: '1.6rem',
          letterSpacing: '-0.02em',
          color: 'var(--text-primary)'
        }}>
          DataPilot
        </span>
      </div>

      {/* Hero Section */}
      <div style={{ textAlign: 'center', maxWidth: '800px', marginBottom: '4rem', zIndex: 1 }}>
        <h2 style={{
          fontFamily: 'var(--font-display)',
          fontSize: '3.5rem',
          fontWeight: 800,
          lineHeight: 1.15,
          letterSpacing: '-0.03em',
          marginBottom: '1.5rem',
          background: 'linear-gradient(to right, var(--text-primary) 30%, var(--text-secondary) 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent'
        }}>
          Spreadsheets to Interactive Dashboards. <br />
          <span style={{
            background: 'linear-gradient(135deg, var(--chart-cyan) 0%, var(--accent-primary) 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            Instantly. Beautifully.
          </span>
        </h2>
        
        <p style={{
          fontSize: '1.15rem',
          color: 'var(--text-secondary)',
          lineHeight: 1.6,
          marginBottom: '2.5rem',
          fontWeight: 400
        }}>
          Upload raw Excel or CSV files and instantly pilot your data. Generate dynamic charts,
          uncover natural-language trends, and summarize vital statistics in a premium glassmorphic workspace.
        </p>

        {/* CTA Buttons */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '1.25rem',
          flexWrap: 'wrap'
        }}>
          <button 
            onClick={onUploadClick}
            className="glass-btn-primary" 
            style={{
              padding: '1rem 2rem',
              fontSize: '1.05rem',
              borderRadius: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              fontWeight: 700
            }}
          >
            <Upload size={18} />
            <span>Upload Dataset File</span>
          </button>
          
          <button 
            onClick={() => onLoadDemoData('sales')}
            className="glass-btn"
            style={{
              padding: '1rem 1.75rem',
              fontSize: '1.05rem',
              borderRadius: '16px',
              fontWeight: 600,
              background: 'var(--card-sub-bg)',
              border: '1px solid var(--glass-border)'
            }}
          >
            <span>Explore Sales Demo</span>
          </button>
        </div>

        {/* Demo Subtitle / Alternative Choices */}
        <div style={{ marginTop: '1.25rem', display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Or load another built-in template:</span>
          <button 
            onClick={() => onLoadDemoData('students')}
            style={{
              background: 'none', border: 'none', color: 'var(--chart-purple)', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', outline: 'none', textDecoration: 'underline'
            }}
          >
            Student Grades
          </button>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>•</span>
          <button 
            onClick={() => onLoadDemoData('gadgets')}
            style={{
              background: 'none', border: 'none', color: 'var(--chart-emerald)', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', outline: 'none', textDecoration: 'underline'
            }}
          >
            Tech Product Sales
          </button>
        </div>
      </div>

      {/* Feature Cards Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: '1.5rem',
        width: '100%',
        zIndex: 1,
        marginTop: '2rem'
      }}>
        {features.map((feat, idx) => {
          const Icon = feat.icon;
          return (
            <div 
              key={idx} 
              className="glass-panel glass-panel-interactive animate-slide-up"
              style={{
                padding: '2rem',
                borderRadius: '20px',
                animationDelay: `${idx * 0.1}s`
              }}
            >
              <div style={{
                background: `rgba(${feat.color === 'var(--chart-cyan)' ? '6, 182, 212' : feat.color === 'var(--accent-success)' ? '16, 185, 129' : feat.color === 'var(--chart-purple)' ? '168, 85, 247' : '245, 158, 11'}, 0.12)`,
                width: '46px',
                height: '46px',
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1.25rem',
                border: `1px solid rgba(${feat.color === 'var(--chart-cyan)' ? '6, 182, 212' : feat.color === 'var(--accent-success)' ? '16, 185, 129' : feat.color === 'var(--chart-purple)' ? '168, 85, 247' : '245, 158, 11'}, 0.25)`
              }}>
                <Icon size={20} style={{ color: feat.color }} />
              </div>
              <h3 style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.2rem',
                fontWeight: 700,
                color: 'var(--text-primary)',
                marginBottom: '0.5rem'
              }}>
                {feat.title}
              </h3>
              <p style={{
                fontSize: '0.85rem',
                color: 'var(--text-secondary)',
                lineHeight: 1.5
              }}>
                {feat.desc}
              </p>
            </div>
          );
        })}
      </div>
      
      {/* Footer */}
      <footer style={{
        marginTop: '6rem',
        borderTop: '1px solid var(--glass-border)',
        paddingTop: '2rem',
        width: '100%',
        textAlign: 'center',
        color: 'var(--text-muted)',
        fontSize: '0.8rem',
        zIndex: 1
      }}>
        <p>© 2026 DataPilot Analytical Systems. Engineered client-side in React with Recharts.</p>
      </footer>
    </div>
  );
}
