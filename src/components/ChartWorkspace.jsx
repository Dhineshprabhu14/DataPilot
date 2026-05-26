import React, { useState, useMemo, useRef } from 'react';
import { 
  ResponsiveContainer, 
  LineChart, Line, 
  BarChart, Bar, 
  PieChart, Pie, Cell, 
  ScatterChart, Scatter, 
  AreaChart, Area, 
  XAxis, YAxis, CartesianGrid, Tooltip, Legend 
} from 'recharts';
import { 
  BarChart3, LineChart as LineIcon, PieChart as PieIcon, 
  AreaChart as AreaIcon, ScatterChart as ScatterIcon, 
  Download, Eye, Grid, Info, Settings, SlidersHorizontal 
} from 'lucide-react';

export default function ChartWorkspace({ data, columns }) {
  // Chart Config States
  const [chartType, setChartType] = useState('line');
  const [xAxisKey, setXAxisKey] = useState('');
  const [yAxisKey, setYAxisKey] = useState('');
  const [groupKey, setGroupKey] = useState('');
  
  // Customization Options
  const [showGrid, setShowGrid] = useState(true);
  const [showTooltip, setShowTooltip] = useState(true);
  const [showLegend, setShowLegend] = useState(true);
  const [curveStyle, setCurveStyle] = useState('monotone'); // monotone or linear
  const [colorPalette, setColorPalette] = useState('cyber'); // cyber, sunset, emerald, amber

  const chartContainerRef = useRef(null);

  // Auto-select initial columns
  React.useEffect(() => {
    if (columns && columns.length > 0) {
      // Find first categorical for X
      const categorical = columns.find(c => c.type === 'categorical');
      const numeric = columns.find(c => c.type === 'numeric');
      
      setXAxisKey(categorical ? categorical.name : columns[0].name);
      setYAxisKey(numeric ? numeric.name : columns[0].name);
    }
  }, [columns]);

  // Color Theme definitions
  const palettes = {
    cyber: ['#06b6d4', '#3b82f6', '#6366f1', '#a855f7', '#ec4899'],
    sunset: ['#f43f5e', '#a855f7', '#f97316', '#eab308', '#ec4899'],
    emerald: ['#10b981', '#14b8a6', '#06b6d4', '#84cc16', '#3b82f6'],
    amber: ['#f59e0b', '#eab308', '#f97316', '#ef4444', '#a855f7']
  };

  const activeColors = palettes[colorPalette] || palettes.cyber;

  // Numerical columns list
  const numericColumns = useMemo(() => columns.filter(c => c.type === 'numeric'), [columns]);
  // All columns list
  const allColumns = useMemo(() => columns, [columns]);

  // Filter group columns (categorical columns that aren't the selected X-axis)
  const availableGroupColumns = useMemo(() => {
    return columns.filter(c => c.type === 'categorical' && c.name !== xAxisKey);
  }, [columns, xAxisKey]);

  // Histogram calculation logic
  const histogramData = useMemo(() => {
    if (chartType !== 'histogram' || !yAxisKey || !data || data.length === 0) return [];
    
    // Extract Y-axis numbers
    const values = data
      .map(row => Number(row[yAxisKey]))
      .filter(v => !isNaN(v) && v !== null && v !== undefined);
      
    if (values.length === 0) return [];
    
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = max - min;
    
    // Set 10 bins
    const binCount = 10;
    const binWidth = range === 0 ? 1 : range / binCount;
    const bins = Array.from({ length: binCount }, (_, i) => {
      const binMin = min + i * binWidth;
      const binMax = binMin + binWidth;
      return {
        binMin,
        binMax,
        label: `${binMin.toFixed(1)} - ${binMax.toFixed(1)}`,
        frequency: 0
      };
    });
    
    values.forEach(v => {
      let binIdx = Math.floor((v - min) / binWidth);
      if (binIdx >= binCount) binIdx = binCount - 1; // handle max value boundary
      if (binIdx < 0) binIdx = 0;
      bins[binIdx].frequency++;
    });
    
    return bins;
  }, [data, yAxisKey, chartType]);

  // Grouped / Restructured Data for Plotting (handles groupings)
  const chartData = useMemo(() => {
    if (chartType === 'histogram') return histogramData;
    if (!data || data.length === 0) return [];
    
    // If no grouping column is selected, return raw rows
    if (!groupKey) {
      // Clean values slightly to handle strings in Y-axis
      return data.map(row => ({
        ...row,
        [yAxisKey]: row[yAxisKey] !== null && row[yAxisKey] !== undefined && !isNaN(Number(row[yAxisKey])) 
          ? Number(row[yAxisKey]) 
          : row[yAxisKey]
      }));
    }
    
    // Grouping selected!
    // Group rows by X-Axis and pivot the Y-Axis by the Group-by Column values.
    // e.g. X: Year, Y: Sales, Group: Region. Output: [{ Year: 2020, North: 500, South: 400 }]
    const groups = {};
    const groupValues = new Set();
    
    data.forEach(row => {
      const xVal = row[xAxisKey];
      const gVal = row[groupKey];
      const yVal = Number(row[yAxisKey]);
      
      if (xVal === undefined || xVal === null) return;
      if (gVal === undefined || gVal === null || gVal === '') return;
      if (isNaN(yVal)) return;
      
      groupValues.add(gVal);
      
      const keyStr = String(xVal);
      if (!groups[keyStr]) {
        groups[keyStr] = { [xAxisKey]: xVal };
      }
      
      // If category has multiple values, we sum them
      if (groups[keyStr][gVal] === undefined) {
        groups[keyStr][gVal] = 0;
      }
      groups[keyStr][gVal] += yVal;
    });
    
    return Object.values(groups);
  }, [data, xAxisKey, yAxisKey, groupKey, chartType, histogramData]);

  // Unique Group Values for rendering multiple bars/lines
  const groupSeriesKeys = useMemo(() => {
    if (!groupKey || chartType === 'histogram' || !data) return [];
    const values = [...new Set(data.map(row => String(row[groupKey])).filter(v => v !== null && v !== undefined && v !== ''))];
    return values;
  }, [data, groupKey, chartType]);

  // Handle Export / Download of Chart SVG
  const handleExportSVG = () => {
    try {
      const svgElement = chartContainerRef.current?.querySelector('svg');
      if (!svgElement) return;

      const serializer = new XMLSerializer();
      let source = serializer.serializeToString(svgElement);
      
      // Add namespaces
      if(!source.match(/^<svg[^>]+xmlns="http:\/\/www\.w3\.org\/2000\/svg"/)){
        source = source.replace(/^<svg/, '<svg xmlns="http://www.w3.org/2000/svg"');
      }
      if(!source.match(/^<svg[^>]+xmlns:xlink="http:\/\/www\.w3\.org\/1999\/xlink"/)){
        source = source.replace(/^<svg/, '<svg xmlns:xlink="http://www.w3.org/1999/xlink"');
      }

      const svgBlob = new Blob([source], {type:"image/svg+xml;charset=utf-8"});
      const svgUrl = URL.createObjectURL(svgBlob);
      const downloadLink = document.createElement("a");
      downloadLink.href = svgUrl;
      downloadLink.download = `datapilot-chart-${yAxisKey}-vs-${xAxisKey}.svg`;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
    } catch (err) {
      alert("Unable to export SVG: " + err.message);
    }
  };

  // Reusable custom glass tooltip
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="glass-panel" style={{
          padding: '0.75rem 1rem',
          background: 'var(--glass-bg)',
          border: '1px solid var(--glass-border)',
          borderRadius: '12px',
          boxShadow: 'var(--glass-shadow)',
          fontSize: '0.85rem'
        }}>
          <p style={{ fontWeight: 700, marginBottom: '0.35rem', color: 'var(--text-primary)' }}>{label}</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
            {payload.map((item, idx) => (
              <span key={idx} style={{ color: item.color || item.fill || 'var(--text-secondary)', display: 'flex', gap: '0.5rem', justifyContent: 'space-between' }}>
                <span>{item.name}:</span>
                <strong>{typeof item.value === 'number' ? item.value.toLocaleString() : item.value}</strong>
              </span>
            ))}
          </div>
        </div>
      );
    }
    return null;
  };

  // Render Core Recharts charts based on selection
  const renderChart = () => {
    if (!chartData || chartData.length === 0) {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)' }}>
          <Info size={36} style={{ marginBottom: '1rem' }} />
          <p>Please configure X-Axis and Y-Axis columns to view the chart.</p>
        </div>
      );
    }

    const commonXAxis = <XAxis dataKey={chartType === 'histogram' ? 'label' : xAxisKey} stroke="var(--text-secondary)" tick={{ fontSize: 11 }} tickLine={{ stroke: 'var(--glass-border)' }} />;
    const commonYAxis = <YAxis stroke="var(--text-secondary)" tick={{ fontSize: 11 }} tickLine={{ stroke: 'var(--glass-border)' }} />;
    const commonGrid = showGrid && <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid-color)" />;
    const commonTooltip = showTooltip && <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'var(--chart-cursor-color)', strokeWidth: 1 }} />;
    const commonLegend = showLegend && <Legend wrapperStyle={{ fontSize: 11, paddingTop: 10 }} />;

    switch (chartType) {
      case 'line':
        return (
          <LineChart data={chartData}>
            {commonGrid}
            {commonXAxis}
            {commonYAxis}
            {commonTooltip}
            {commonLegend}
            {groupSeriesKeys.length > 0 ? (
              groupSeriesKeys.map((key, idx) => (
                <Line 
                  key={key}
                  type={curveStyle}
                  dataKey={key}
                  name={key}
                  stroke={activeColors[idx % activeColors.length]}
                  strokeWidth={2.5}
                  activeDot={{ r: 6 }}
                  dot={{ r: 3 }}
                  animationDuration={800}
                />
              ))
            ) : (
              <Line 
                type={curveStyle}
                dataKey={yAxisKey}
                name={yAxisKey}
                stroke={activeColors[0]}
                strokeWidth={3}
                activeDot={{ r: 8 }}
                dot={{ r: 4 }}
                animationDuration={800}
              />
            )}
          </LineChart>
        );

      case 'bar':
        return (
          <BarChart data={chartData}>
            {commonGrid}
            {commonXAxis}
            {commonYAxis}
            {commonTooltip}
            {commonLegend}
            {groupSeriesKeys.length > 0 ? (
              groupSeriesKeys.map((key, idx) => (
                <Bar 
                  key={key} 
                  dataKey={key} 
                  name={key} 
                  fill={activeColors[idx % activeColors.length]} 
                  radius={[4, 4, 0, 0]}
                  animationDuration={800}
                />
              ))
            ) : (
              <Bar 
                dataKey={yAxisKey} 
                name={yAxisKey} 
                fill={activeColors[0]} 
                radius={[6, 6, 0, 0]}
                animationDuration={800}
              />
            )}
          </BarChart>
        );

      case 'area':
        return (
          <AreaChart data={chartData}>
            <defs>
              {activeColors.map((color, idx) => (
                <linearGradient key={idx} id={`areaGrad-${idx}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={color} stopOpacity={0.4}/>
                  <stop offset="95%" stopColor={color} stopOpacity={0.0}/>
                </linearGradient>
              ))}
            </defs>
            {commonGrid}
            {commonXAxis}
            {commonYAxis}
            {commonTooltip}
            {commonLegend}
            {groupSeriesKeys.length > 0 ? (
              groupSeriesKeys.map((key, idx) => (
                <Area 
                  key={key}
                  type={curveStyle}
                  dataKey={key}
                  name={key}
                  stroke={activeColors[idx % activeColors.length]}
                  fill={`url(#areaGrad-${idx})`}
                  strokeWidth={2.5}
                  animationDuration={800}
                />
              ))
            ) : (
              <Area 
                type={curveStyle}
                dataKey={yAxisKey}
                name={yAxisKey}
                stroke={activeColors[0]}
                fill={`url(#areaGrad-0)`}
                strokeWidth={3}
                animationDuration={800}
              />
            )}
          </AreaChart>
        );

      case 'scatter':
        return (
          <ScatterChart>
            {commonGrid}
            <XAxis type={columns.find(c => c.name === xAxisKey)?.type === 'numeric' ? 'number' : 'category'} dataKey={xAxisKey} name={xAxisKey} stroke="var(--text-secondary)" tick={{ fontSize: 11 }} />
            <YAxis type="number" dataKey={yAxisKey} name={yAxisKey} stroke="var(--text-secondary)" tick={{ fontSize: 11 }} />
            {commonTooltip}
            {commonLegend}
            {groupSeriesKeys.length > 0 ? (
              groupSeriesKeys.map((key, idx) => (
                <Scatter 
                  key={key}
                  name={key}
                  data={data.filter(row => String(row[groupKey]) === key)}
                  fill={activeColors[idx % activeColors.length]}
                  animationDuration={800}
                />
              ))
            ) : (
              <Scatter 
                name={`${yAxisKey} vs ${xAxisKey}`} 
                data={data} 
                fill={activeColors[0]}
                animationDuration={800}
              />
            )}
          </ScatterChart>
        );

      case 'pie':
        // Sum values by Category to draw Pie sections cleanly
        const pieData = (() => {
          const sums = {};
          data.forEach(row => {
            const cat = String(row[xAxisKey]);
            const val = Number(row[yAxisKey]);
            if (cat !== undefined && cat !== null && cat !== '' && !isNaN(val)) {
              sums[cat] = (sums[cat] || 0) + val;
            }
          });
          // cap to top 7 categories + others to keep Pie gorgeous
          const sortedSums = Object.keys(sums).map(key => ({
            name: key,
            value: Number(sums[key].toFixed(2))
          })).sort((a, b) => b.value - a.value);
          
          if (sortedSums.length > 7) {
            const top = sortedSums.slice(0, 6);
            const othersSum = sortedSums.slice(6).reduce((a, b) => a + b.value, 0);
            top.push({ name: 'Others', value: Number(othersSum.toFixed(2)) });
            return top;
          }
          return sortedSums;
        })();

        return (
          <PieChart>
            {commonTooltip}
            {commonLegend}
            <Pie
              data={pieData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
              outerRadius={100}
              fill="#8884d8"
              dataKey="value"
              animationDuration={800}
            >
              {pieData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={activeColors[index % activeColors.length]} />
              ))}
            </Pie>
          </PieChart>
        );

      case 'histogram':
        return (
          <BarChart data={chartData}>
            {commonGrid}
            {commonXAxis}
            <YAxis stroke="var(--text-secondary)" tick={{ fontSize: 11 }} label={{ value: 'Frequency', angle: -90, position: 'insideLeft', style: { fill: 'var(--text-secondary)', fontSize: 11 } }} />
            {commonTooltip}
            <Bar 
              dataKey="frequency" 
              name="Frequency" 
              fill={activeColors[1]} 
              radius={[4, 4, 0, 0]}
              animationDuration={800}
            />
          </BarChart>
        );

      default:
        return null;
    }
  };

  const chartIcons = [
    { type: 'line', icon: LineIcon, name: 'Line' },
    { type: 'bar', icon: BarChart3, name: 'Bar' },
    { type: 'area', icon: AreaIcon, name: 'Area' },
    { type: 'pie', icon: PieIcon, name: 'Pie' },
    { type: 'scatter', icon: ScatterIcon, name: 'Scatter' },
    { type: 'histogram', icon: BarChart3, name: 'Histogram' }
  ];

  return (
    <div className="workspace-layout animate-fade-in">
      
      {/* LEFT COLUMN: CONTROL CARD */}
      <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: '20px' }}>
        
        {/* Title */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.75rem' }}>
          <SlidersHorizontal size={18} style={{ color: 'var(--accent-primary)' }} />
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', fontWeight: 700 }}>
            Visualizer Settings
          </h3>
        </div>

        {/* 1. Chart Types Selection Grid */}
        <div style={{ marginBottom: '1.5rem' }}>
          <span className="glass-label">Visualization Type</span>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '0.5rem',
            marginTop: '0.5rem'
          }}>
            {chartIcons.map((item) => {
              const Icon = item.icon;
              const isActive = chartType === item.type;
              return (
                <button
                  key={item.type}
                  onClick={() => {
                    setChartType(item.type);
                    if (item.type === 'histogram') {
                      setGroupKey(''); // Reset grouping for histogram
                    }
                  }}
                  className="glass-panel-interactive"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '0.35rem',
                    padding: '0.6rem 0.25rem',
                    background: isActive ? 'linear-gradient(135deg, rgba(99, 102, 241, 0.2) 0%, rgba(79, 70, 229, 0.1) 100%)' : 'var(--chart-btn-bg)',
                    border: isActive ? '1px solid var(--accent-primary)' : '1px solid var(--glass-border)',
                    borderRadius: '10px',
                    color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                    cursor: 'pointer',
                    fontSize: '0.75rem',
                    fontWeight: isActive ? 700 : 500
                  }}
                >
                  <Icon size={16} style={{ color: isActive ? 'var(--accent-primary)' : 'inherit' }} />
                  <span>{item.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Dimension Mappings */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
          
          {/* X Axis Dropdown */}
          {chartType !== 'histogram' && (
            <div>
              <label className="glass-label" htmlFor="x-axis-select">X-Axis Column (Labels)</label>
              <select 
                id="x-axis-select"
                value={xAxisKey}
                onChange={(e) => setXAxisKey(e.target.value)}
                className="glass-select"
                style={{ marginTop: '0.25rem', borderRadius: '10px' }}
              >
                {allColumns.map((col, idx) => (
                  <option key={idx} value={col.name}>{col.name} ({col.type === 'numeric' ? '123' : 'abc'})</option>
                ))}
              </select>
            </div>
          )}

          {/* Y Axis Dropdown */}
          <div>
            <label className="glass-label" htmlFor="y-axis-select">
              {chartType === 'histogram' ? 'Distribution Column' : 'Y-Axis Column (Values)'}
            </label>
            <select 
              id="y-axis-select"
              value={yAxisKey}
              onChange={(e) => setYAxisKey(e.target.value)}
              className="glass-select"
              style={{ marginTop: '0.25rem', borderRadius: '10px' }}
            >
              {numericColumns.map((col, idx) => (
                <option key={idx} value={col.name}>{col.name} (🔢)</option>
              ))}
              {/* Fallback to show all if no numerical available */}
              {numericColumns.length === 0 && allColumns.map((col, idx) => (
                <option key={idx} value={col.name}>{col.name}</option>
              ))}
            </select>
          </div>

          {/* Group-by Dropdown */}
          {chartType !== 'histogram' && chartType !== 'pie' && (
            <div>
              <label className="glass-label" htmlFor="group-select">Group By / Series (Optional)</label>
              <select 
                id="group-select"
                value={groupKey}
                onChange={(e) => setGroupKey(e.target.value)}
                className="glass-select"
                style={{ marginTop: '0.25rem', borderRadius: '10px' }}
              >
                <option value="">-- No Grouping --</option>
                {availableGroupColumns.map((col, idx) => (
                  <option key={idx} value={col.name}>{col.name} (🔠)</option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* 3. Style Options */}
        <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          
          {/* Color Palettes Picker */}
          <div>
            <span className="glass-label">Accent Theme Palette</span>
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
              {Object.keys(palettes).map((pal) => (
                <button
                  key={pal}
                  onClick={() => setColorPalette(pal)}
                  style={{
                    flex: 1,
                    height: '24px',
                    borderRadius: '6px',
                    border: colorPalette === pal ? '2px solid var(--text-primary)' : '1px solid var(--glass-border)',
                    background: `linear-gradient(90deg, ${palettes[pal][0]} 0%, ${palettes[pal][1]} 100%)`,
                    cursor: 'pointer',
                    outline: 'none',
                    boxShadow: colorPalette === pal ? '0 0 8px rgba(99, 102, 241, 0.4)' : 'none',
                    transition: 'all 0.15s ease'
                  }}
                  title={pal.toUpperCase()}
                />
              ))}
            </div>
          </div>

          {/* Curve Style for Line/Area */}
          {(chartType === 'line' || chartType === 'area') && (
            <div>
              <span className="glass-label">Line Curve Smoothing</span>
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.4rem' }}>
                <button
                  onClick={() => setCurveStyle('monotone')}
                  className="glass-btn"
                  style={{
                    flex: 1,
                    padding: '0.4rem',
                    fontSize: '0.75rem',
                    borderRadius: '8px',
                    background: curveStyle === 'monotone' ? 'var(--btn-active-bg)' : 'transparent',
                    borderColor: curveStyle === 'monotone' ? 'var(--accent-primary)' : 'var(--glass-border)'
                  }}
                >
                  Smooth Curves
                </button>
                <button
                  onClick={() => setCurveStyle('linear')}
                  className="glass-btn"
                  style={{
                    flex: 1,
                    padding: '0.4rem',
                    fontSize: '0.75rem',
                    borderRadius: '8px',
                    background: curveStyle === 'linear' ? 'var(--btn-active-bg)' : 'transparent',
                    borderColor: curveStyle === 'linear' ? 'var(--accent-primary)' : 'var(--glass-border)'
                  }}
                >
                  Sharp Straight
                </button>
              </div>
            </div>
          )}

          {/* Toggle Switches */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginTop: '0.25rem' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', cursor: 'pointer', color: 'var(--text-secondary)' }}>
              <input type="checkbox" checked={showGrid} onChange={(e) => setShowGrid(e.target.checked)} style={{ accentColor: 'var(--accent-primary)' }} />
              <span>Show Grid Lines</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', cursor: 'pointer', color: 'var(--text-secondary)' }}>
              <input type="checkbox" checked={showTooltip} onChange={(e) => setShowTooltip(e.target.checked)} style={{ accentColor: 'var(--accent-primary)' }} />
              <span>Show Interactive Tooltips</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', cursor: 'pointer', color: 'var(--text-secondary)' }}>
              <input type="checkbox" checked={showLegend} onChange={(e) => setShowLegend(e.target.checked)} style={{ accentColor: 'var(--accent-primary)' }} />
              <span>Show Series Legend</span>
            </label>
          </div>
        </div>

      </div>

      {/* RIGHT COLUMN: CHART OUTPUT PORT */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', height: '100%' }}>
        <div className="glass-panel" style={{ 
          padding: '1.5rem', 
          borderRadius: '20px', 
          height: '480px',
          display: 'flex',
          flexDirection: 'column'
        }}>
          
          {/* Header Actions */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '1.5rem',
            borderBottom: '1px solid var(--glass-border)',
            paddingBottom: '0.75rem'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Eye size={18} style={{ color: 'var(--chart-cyan)' }} />
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', fontWeight: 700 }}>
                Interactive Plot Canvas
              </h3>
            </div>

            {chartData.length > 0 && (
              <button 
                onClick={handleExportSVG}
                className="glass-btn" 
                style={{
                  padding: '0.4rem 0.85rem',
                  fontSize: '0.75rem',
                  borderRadius: '10px',
                  border: '1px solid rgba(6, 182, 212, 0.3)',
                  background: 'rgba(6, 182, 212, 0.08)',
                  color: 'var(--chart-cyan)'
                }}
                title="Download scalable SVG vector file"
              >
                <Download size={13} />
                <span>Export SVG</span>
              </button>
            )}
          </div>

          {/* Recharts Wrapper Box */}
          <div 
            ref={chartContainerRef} 
            className="chart-container-wrapper" 
            style={{ 
              flex: 1, 
              width: '100%', 
              height: '100%',
              minHeight: '320px',
              position: 'relative'
            }}
          >
            <ResponsiveContainer width="99%" height="99%">
              {renderChart()}
            </ResponsiveContainer>
          </div>

        </div>
      </div>

    </div>
  );
}
