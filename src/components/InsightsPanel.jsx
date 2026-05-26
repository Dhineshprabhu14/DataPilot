import React, { useMemo } from 'react';
import { calculateStats, generateInsights } from '../utils/dataParser';
import { Compass, TrendingUp, Info, Hash, Star, Percent, BarChart3, AlertCircle } from 'lucide-react';

export default function InsightsPanel({ data, columns, activeTab }) {
  // Use first numerical and first categorical columns as default if active workspace tab is empty
  const defaultKeys = useMemo(() => {
    if (!columns || columns.length === 0) return { xAxis: '', yAxis: '' };
    const categorical = columns.find(c => c.type === 'categorical');
    const numeric = columns.find(c => c.type === 'numeric');
    return {
      xAxis: categorical ? categorical.name : columns[0].name,
      yAxis: numeric ? numeric.name : columns[0].name
    };
  }, [columns]);

  // Try to grab selections from active DOM inputs if available, otherwise fallback to defaults
  // That guarantees the insights panel automatically updates when the user adjusts dropdowns in the Visualizer!
  const selections = useMemo(() => {
    const xSelect = document.getElementById('x-axis-select');
    const ySelect = document.getElementById('y-axis-select');
    
    return {
      xAxis: xSelect ? xSelect.value : defaultKeys.xAxis,
      yAxis: ySelect ? ySelect.value : defaultKeys.yAxis
    };
  }, [defaultKeys, data, activeTab]); // Redo when activeTab or data changes to sync

  const stats = useMemo(() => {
    if (!data || data.length === 0 || !selections.yAxis) return null;
    return calculateStats(data, selections.yAxis);
  }, [data, selections.yAxis]);

  const insights = useMemo(() => {
    if (!data || data.length === 0 || !selections.xAxis || !selections.yAxis) return [];
    return generateInsights(data, selections.xAxis, selections.yAxis, columns);
  }, [data, selections.xAxis, selections.yAxis, columns]);

  if (!stats) {
    return (
      <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: '20px', textAlign: 'center', color: 'var(--text-muted)' }}>
        <p>Upload a file or choose columns to view automated analytical insights.</p>
      </div>
    );
  }

  const statCards = [
    { label: 'Count', value: stats.count, icon: Hash, desc: 'Total data points' },
    { label: 'Mean', value: stats.mean.toLocaleString(), icon: Percent, desc: 'Average value' },
    { label: 'Median', value: stats.median.toLocaleString(), icon: Star, desc: 'Middle value' },
    { label: 'Std Dev', value: stats.stdDev.toLocaleString(), icon: TrendingUp, desc: 'Dispersion' },
    { label: 'Minimum', value: stats.min.toLocaleString(), icon: Info, desc: 'Lowest value' },
    { label: 'Maximum', value: stats.max.toLocaleString(), icon: Star, desc: 'Highest value' }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* 1. Quick Stats Grid */}
      <div>
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.85rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Statistical Summary: {selections.yAxis}
        </h3>
        
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
          gap: '1rem'
        }}>
          {statCards.map((card, idx) => {
            const Icon = card.icon;
            return (
              <div 
                key={idx} 
                className="glass-panel animate-slide-up"
                style={{
                  padding: '1rem 1.25rem',
                  borderRadius: '16px',
                  animationDelay: `${idx * 0.05}s`
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>{card.label}</span>
                  <Icon size={14} style={{ color: 'var(--accent-primary)' }} />
                </div>
                <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.15rem' }}>
                  {card.value}
                </div>
                <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{card.desc}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Automated Smart Insights */}
      <div className="glass-panel animate-fade-in" style={{ padding: '1.5rem', borderRadius: '20px' }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          marginBottom: '1.25rem',
          borderBottom: '1px solid var(--glass-border)',
          paddingBottom: '0.75rem'
        }}>
          <Compass size={18} style={{ color: 'var(--chart-cyan)' }} />
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', fontWeight: 700 }}>
            Automated Insights Engine
          </h3>
        </div>

        {insights.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {insights.map((insight, idx) => (
              <div 
                key={idx}
                style={{
                  padding: '1rem 1.25rem',
                  background: 'var(--card-sub-bg)',
                  border: '1px solid var(--glass-border)',
                  borderRadius: '14px',
                  position: 'relative',
                  overflow: 'hidden'
                }}
              >
                {/* Visual Accent glow line */}
                <div style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  bottom: 0,
                  width: '3px',
                  background: idx % 3 === 0 ? 'var(--chart-cyan)' : idx % 3 === 1 ? 'var(--chart-purple)' : 'var(--chart-emerald)'
                }} />
                
                <h4 style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '0.9rem',
                  fontWeight: 700,
                  color: 'var(--text-primary)',
                  marginBottom: '0.35rem',
                  paddingLeft: '0.25rem'
                }}>
                  {insight.title}
                </h4>
                <p style={{
                  fontSize: '0.85rem',
                  color: 'var(--text-secondary)',
                  lineHeight: 1.5,
                  paddingLeft: '0.25rem'
                }}>
                  {insight.content}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            padding: '1rem',
            background: 'rgba(99, 102, 241, 0.05)',
            border: '1px solid rgba(99, 102, 241, 0.1)',
            borderRadius: '12px',
            color: 'var(--text-secondary)'
          }}>
            <AlertCircle size={16} style={{ color: 'var(--accent-primary)', flexShrink: 0 }} />
            <span style={{ fontSize: '0.8rem' }}>
              Adjust visualizer axis dropdowns to trigger specific trend insights, category aggregates, and correlation formulas.
            </span>
          </div>
        )}
      </div>

    </div>
  );
}
