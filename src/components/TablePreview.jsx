import React, { useState, useMemo, useRef } from 'react';
import { Search, ChevronLeft, ChevronRight, Hash, Type, HelpCircle, Columns, CheckSquare, Square, Eye, EyeOff } from 'lucide-react';

export default function TablePreview({ data, columns }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 10;

  // Horizontal Drag-to-Scroll Logic
  const containerRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, scrollLeft: 0 });

  // Column Visibility States
  const [showColumnManager, setShowColumnManager] = useState(false);
  const [columnSearch, setColumnSearch] = useState('');
  const [visibleColumnNames, setVisibleColumnNames] = useState(() => columns.map(c => c.name));

  // Reset visible columns if dataset changes
  React.useEffect(() => {
    setVisibleColumnNames(columns.map(c => c.name));
  }, [columns]);

  const handleMouseDown = (e) => {
    if (!containerRef.current) return;
    // Don't drag if clicking buttons, select boxes, or inputs
    if (e.target.tagName === 'BUTTON' || e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
    
    setIsDragging(true);
    dragStart.current = {
      x: e.pageX - containerRef.current.offsetLeft,
      scrollLeft: containerRef.current.scrollLeft
    };
  };

  const handleMouseLeave = () => {
    setIsDragging(false);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleMouseMove = (e) => {
    if (!isDragging || !containerRef.current) return;
    e.preventDefault();
    const x = e.pageX - containerRef.current.offsetLeft;
    const walk = (x - dragStart.current.x) * 1.5; // Scroll speed multiplier
    containerRef.current.scrollLeft = dragStart.current.scrollLeft - walk;
  };

  // Filter rows based on search keyword
  const filteredRows = useMemo(() => {
    if (!searchTerm.trim()) return data;
    
    const term = searchTerm.toLowerCase().trim();
    return data.filter(row => {
      return Object.values(row).some(val => {
        if (val === null || val === undefined) return false;
        return String(val).toLowerCase().includes(term);
      });
    });
  }, [data, searchTerm]);

  // Filter column items rendered in the table
  const activeColumns = useMemo(() => {
    return columns.filter(col => visibleColumnNames.includes(col.name));
  }, [columns, visibleColumnNames]);

  // Filter columns inside Column Manager based on search query
  const filteredManagerColumns = useMemo(() => {
    if (!columnSearch.trim()) return columns;
    const term = columnSearch.toLowerCase().trim();
    return columns.filter(c => c.name.toLowerCase().includes(term));
  }, [columns, columnSearch]);

  // Reset pagination when search changes
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  // Pagination bounds
  const totalPages = Math.max(1, Math.ceil(filteredRows.length / rowsPerPage));
  const indexOfLastRow = currentPage * rowsPerPage;
  const indexOfFirstRow = indexOfLastRow - rowsPerPage;
  const currentRows = filteredRows.slice(indexOfFirstRow, indexOfLastRow);

  const handlePrevPage = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  // Toggle dynamic column checkboxes
  const handleToggleColumn = (colName) => {
    setVisibleColumnNames(prev => {
      if (prev.includes(colName)) {
        // Prevent hiding ALL columns to avoid empty tables
        if (prev.length === 1) return prev;
        return prev.filter(name => name !== colName);
      } else {
        return [...prev, colName];
      }
    });
  };

  const handleShowAllColumns = () => {
    setVisibleColumnNames(columns.map(c => c.name));
  };

  const handleHideAllColumns = () => {
    // Keep first column visible to avoid blank grid
    setVisibleColumnNames([columns[0].name]);
  };

  return (
    <div className="glass-panel animate-fade-in" style={{ 
      padding: '1.5rem', 
      borderRadius: '24px',
      border: '1px solid rgba(99, 102, 241, 0.25)',
      boxShadow: 'var(--glass-shadow), 0 0 35px -15px rgba(6, 182, 212, 0.15)'
    }}>
      
      {/* Table Title and Header bar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1rem',
        marginBottom: '1.5rem'
      }}>
        <div>
          <h3 style={{ 
            fontFamily: 'var(--font-display)', 
            fontSize: '1.4rem', 
            fontWeight: 800, 
            marginBottom: '0.25rem',
            background: 'linear-gradient(135deg, var(--chart-cyan) 0%, var(--accent-primary) 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            Dataset Explorer
          </h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            Showing parsed records. Use the mouse to click-and-drag horizontally to pan across columns!
          </p>
        </div>

        {/* Dynamic Controls Row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          
          {/* Column Toggle Button */}
          <button 
            onClick={() => setShowColumnManager(!showColumnManager)}
            className="glass-btn"
            style={{
              padding: '0.75rem 1.15rem',
              borderRadius: '12px',
              border: showColumnManager ? '1px solid var(--chart-cyan)' : '1px solid var(--glass-border)',
              background: showColumnManager ? 'rgba(6, 182, 212, 0.15)' : 'var(--glass-bg)',
              color: showColumnManager ? 'var(--chart-cyan)' : 'var(--text-primary)'
            }}
          >
            <Columns size={16} />
            <span>Manage Columns ({activeColumns.length}/{columns.length})</span>
          </button>

          {/* Search Input */}
          <div style={{ position: 'relative', minWidth: '240px' }}>
            <input 
              type="text" 
              placeholder="Search rows..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="glass-input"
              style={{
                paddingLeft: '2.5rem',
                borderRadius: '12px',
                border: searchTerm ? '1px solid var(--accent-primary)' : '1px solid var(--glass-border)'
              }}
            />
            <Search size={16} style={{
              position: 'absolute',
              left: '0.9rem',
              top: '50%',
              transform: 'translateY(-50%)',
              color: searchTerm ? 'var(--accent-primary)' : 'var(--text-muted)'
            }} />
          </div>

        </div>
      </div>

      {/* Dynamic Column Manager Slide-Down Panel */}
      {showColumnManager && (
        <div className="glass-panel animate-slide-up" style={{
          padding: '1.25rem',
          borderRadius: '16px',
          background: 'var(--column-manager-bg)',
          border: '1px solid var(--glass-border)',
          marginBottom: '1.5rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--chart-cyan)' }}>
              Column Visibility Manager
            </span>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button 
                onClick={handleShowAllColumns}
                className="glass-btn" 
                style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem', borderRadius: '8px' }}
              >
                Show All
              </button>
              <button 
                onClick={handleHideAllColumns}
                className="glass-btn" 
                style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem', borderRadius: '8px' }}
              >
                Hide All
              </button>
            </div>
          </div>

          {/* Search box for Columns */}
          <div style={{ position: 'relative', marginBottom: '0.85rem' }}>
            <input 
              type="text" 
              placeholder="Search column names..." 
              value={columnSearch}
              onChange={(e) => setColumnSearch(e.target.value)}
              className="glass-input"
              style={{
                paddingLeft: '2.2rem',
                paddingTop: '0.5rem',
                paddingBottom: '0.5rem',
                borderRadius: '8px',
                fontSize: '0.8rem'
              }}
            />
            <Search size={14} style={{
              position: 'absolute',
              left: '0.8rem',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-muted)'
            }} />
          </div>

          {/* Checkboxes Grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
            gap: '0.5rem',
            maxHeight: '140px',
            overflowY: 'auto',
            padding: '0.25rem',
            borderTop: '1px solid var(--glass-border)',
            paddingTop: '0.75rem'
          }}>
            {filteredManagerColumns.map((col, idx) => {
              const isChecked = visibleColumnNames.includes(col.name);
              return (
                <label 
                  key={idx}
                  onClick={() => handleToggleColumn(col.name)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    fontSize: '0.8rem',
                    color: isChecked ? 'var(--text-primary)' : 'var(--text-muted)',
                    cursor: 'pointer',
                    userSelect: 'none',
                    padding: '0.25rem 0.5rem',
                    background: isChecked ? 'rgba(99, 102, 241, 0.06)' : 'transparent',
                    border: isChecked ? '1px solid rgba(99, 102, 241, 0.2)' : '1px solid transparent',
                    borderRadius: '6px',
                    transition: 'all 0.15s ease'
                  }}
                >
                  {isChecked ? (
                    <Eye size={14} style={{ color: 'var(--accent-primary)' }} />
                  ) : (
                    <EyeOff size={14} style={{ color: 'var(--text-muted)' }} />
                  )}
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {col.name}
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* Dynamic Column Metadata Badges */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
        flexWrap: 'wrap',
        padding: '0.85rem',
        background: 'var(--card-sub-bg)',
        borderRadius: '12px',
        border: '1px solid var(--glass-border)',
        marginBottom: '1.5rem'
      }}>
        <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)', marginRight: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Rendered columns:
        </span>
        {activeColumns.map((col, idx) => (
          <span 
            key={idx} 
            className={`badge ${col.type === 'numeric' ? 'badge-numeric' : 'badge-categorical'}`}
            style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }}
          >
            {col.type === 'numeric' ? <Hash size={11} style={{ marginRight: '2px' }} /> : <Type size={11} style={{ marginRight: '2px' }} />}
            {col.name}
          </span>
        ))}
      </div>

      {/* Drag-to-Scroll table container viewport */}
      <div 
        ref={containerRef}
        onMouseDown={handleMouseDown}
        onMouseLeave={handleMouseLeave}
        onMouseUp={handleMouseUp}
        onMouseMove={handleMouseMove}
        className="table-container" 
        style={{ 
          border: '1px solid rgba(99, 102, 241, 0.25)', 
          background: 'var(--table-container-bg)',
          cursor: isDragging ? 'grabbing' : 'grab',
          userSelect: 'none', // Prevent text selection highlight during dragging
          transition: 'border 0.2s ease',
          boxShadow: isDragging ? 'inset 0 0 15px rgba(99, 102, 241, 0.15)' : 'none'
        }}
      >
        <table className="glass-table" style={{ width: 'max-content', minWidth: '100%' }}>
          <thead>
            <tr>
              <th style={{ width: '60px', textAlign: 'center' }}>#</th>
              {activeColumns.map((col, idx) => (
                <th key={idx} style={{
                  padding: '1rem 1.25rem',
                  fontSize: '0.85rem',
                  borderBottom: '2px solid rgba(99, 102, 241, 0.2)'
                }}>
                  {col.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {currentRows.length > 0 ? (
              currentRows.map((row, rowIdx) => (
                <tr key={rowIdx} style={{
                  background: rowIdx % 2 === 0 ? 'var(--table-zebra-bg)' : 'transparent',
                  transition: 'background 0.15s ease'
                }}>
                  <td style={{ 
                    textAlign: 'center', 
                    color: 'var(--text-muted)', 
                    fontWeight: 600,
                    borderBottom: '1px solid var(--glass-border)'
                  }}>
                    {indexOfFirstRow + rowIdx + 1}
                  </td>
                  {activeColumns.map((col, colIdx) => {
                    const value = row[col.name];
                    return (
                      <td key={colIdx} style={{
                        whiteSpace: 'normal',
                        wordBreak: 'break-word',
                        minWidth: '160px',
                        maxWidth: '300px',
                        lineHeight: '1.45',
                        fontSize: '0.85rem',
                        padding: '0.9rem 1.25rem',
                        borderBottom: '1px solid var(--glass-border)',
                        color: 'var(--text-primary)'
                      }}>
                        {value === null || value === undefined ? (
                          <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>null</span>
                        ) : col.type === 'numeric' ? (
                          typeof value === 'number' ? value.toLocaleString(undefined, { maximumFractionDigits: 4 }) : String(value)
                        ) : (
                          String(value)
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={activeColumns.length + 1} style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
                  No matching records found. Try adjusting your search term.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Paginated Footer controls */}
      {filteredRows.length > 0 && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginTop: '1.25rem',
          flexWrap: 'wrap',
          gap: '1rem'
        }}>
          {/* Stats count */}
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            Showing <strong>{indexOfFirstRow + 1}</strong> to <strong>{Math.min(indexOfLastRow, filteredRows.length)}</strong> of <strong>{filteredRows.length}</strong> records 
            {searchTerm && ` (filtered from ${data.length})`}
          </span>

          {/* Button actions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button 
              onClick={handlePrevPage}
              disabled={currentPage === 1}
              className="glass-btn animate-fade-in"
              style={{ padding: '0.4rem 0.75rem', borderRadius: '10px' }}
            >
              <ChevronLeft size={16} />
            </button>
            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>
              Page {currentPage} of {totalPages}
            </span>
            <button 
              onClick={handleNextPage}
              disabled={currentPage === totalPages}
              className="glass-btn animate-fade-in"
              style={{ padding: '0.4rem 0.75rem', borderRadius: '10px' }}
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
