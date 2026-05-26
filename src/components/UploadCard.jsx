import React, { useState, useRef } from 'react';
import { Upload, FileSpreadsheet, AlertCircle, RefreshCw, Database } from 'lucide-react';

export default function UploadCard({ onFileSelect, onLoadDemoData, isLoading, error }) {
  const [isDragActive, setIsDragActive] = useState(false);
  const fileInputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragActive(true);
    } else if (e.type === 'dragleave') {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndProcessFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      validateAndProcessFile(e.target.files[0]);
    }
  };

  const validateAndProcessFile = (file) => {
    const ext = file.name.split('.').pop().toLowerCase();
    if (['csv', 'xlsx', 'xls', 'tsv'].includes(ext)) {
      onFileSelect(file);
    } else {
      // Direct error trigger if unsupported format before parsing
      onFileSelect(file, `Invalid file format (.${ext}). Please select an Excel or CSV file.`);
    }
  };

  const onButtonClick = () => {
    fileInputRef.current.click();
  };

  return (
    <div className="animate-slide-up" style={{ width: '100%', maxWidth: '680px', margin: '2rem auto' }}>
      <div 
        className="glass-panel" 
        style={{
          padding: '3rem 2rem',
          textAlign: 'center',
          border: isDragActive ? '2px dashed var(--accent-primary)' : '1px solid var(--glass-border)',
          background: isDragActive ? 'var(--glass-bg-hover)' : 'var(--glass-bg)',
          borderRadius: '24px',
          boxShadow: isDragActive ? '0 12px 30px var(--accent-glow)' : 'var(--glass-shadow)',
          transition: 'all 0.2s ease-in-out',
          position: 'relative'
        }}
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
      >
        {/* Hidden File Input */}
        <input 
          ref={fileInputRef}
          type="file" 
          id="dataset-upload-input" 
          accept=".csv,.xlsx,.xls,.tsv" 
          onChange={handleChange}
          style={{ display: 'none' }}
        />

        {isLoading ? (
          // Loading Spinner Layout
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '2rem 0' }}>
            <div style={{ position: 'relative', marginBottom: '1.5rem' }}>
              <div style={{
                width: '60px',
                height: '60px',
                borderRadius: '50%',
                border: '3px solid rgba(99, 102, 241, 0.1)',
                borderTopColor: 'var(--accent-primary)',
                animation: 'spin 1s linear infinite'
              }} />
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '60px',
                height: '60px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Database size={20} className="animate-pulse-slow" style={{ color: 'var(--accent-primary)' }} />
              </div>
            </div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', marginBottom: '0.5rem' }}>
              Parsing Spreadsheet File...
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Analyzing values, detecting columns, and building analytical structures.
            </p>
            
            {/* Inline CSS animation styles for spinning loader */}
            <style>{`
              @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
              }
            `}</style>
          </div>
        ) : (
          // Default Upload Dropzone
          <>
            <div style={{
              background: 'rgba(99, 102, 241, 0.08)',
              width: '64px',
              height: '64px',
              borderRadius: '16px',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '1.5rem',
              border: '1px solid rgba(99, 102, 241, 0.15)',
              color: 'var(--accent-primary)'
            }}>
              <Upload size={28} />
            </div>

            <h3 style={{
              fontFamily: 'var(--font-display)',
              fontSize: '1.4rem',
              fontWeight: 700,
              color: 'var(--text-primary)',
              marginBottom: '0.75rem'
            }}>
              Upload your dataset
            </h3>
            
            <p style={{
              fontSize: '0.9rem',
              color: 'var(--text-secondary)',
              maxWidth: '420px',
              margin: '0 auto 1.75rem auto',
              lineHeight: 1.5
            }}>
              Drag and drop your spreadsheet here, or click to browse. Supports Excel (.xlsx, .xls) and CSV files.
            </p>

            <button 
              onClick={onButtonClick}
              className="glass-btn-primary" 
              style={{
                padding: '0.75rem 1.75rem',
                fontSize: '0.9rem',
                borderRadius: '12px',
                marginBottom: '1.5rem'
              }}
            >
              Select File
            </button>

            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '1.5rem',
              fontSize: '0.8rem',
              color: 'var(--text-muted)',
              borderTop: '1px solid var(--glass-border)',
              paddingTop: '1.5rem',
              marginTop: '1.5rem'
            }}>
              <span>Max size: 50MB</span>
              <span>•</span>
              <span>Parsed 100% locally</span>
            </div>
          </>
        )}

        {/* Error Alert Display */}
        {error && (
          <div className="glass-panel" style={{
            marginTop: '1.5rem',
            padding: '1rem 1.25rem',
            background: 'rgba(239, 68, 68, 0.08)',
            border: '1px solid rgba(239, 68, 68, 0.25)',
            borderRadius: '14px',
            color: 'var(--accent-danger)',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '0.75rem',
            textAlign: 'left'
          }}>
            <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '0.1rem' }} />
            <div>
              <h4 style={{ fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.25rem' }}>Upload Error</h4>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>{error}</p>
            </div>
          </div>
        )}
      </div>

      {/* Underneath Quick Demo Shortcuts */}
      {!isLoading && (
        <div style={{
          textAlign: 'center',
          marginTop: '1.75rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.75rem'
        }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Don't have a dataset ready? Load a demo instant template:</span>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <button 
              onClick={() => onLoadDemoData('sales')}
              className="glass-btn"
              style={{ padding: '0.5rem 1rem', fontSize: '0.8rem', borderRadius: '10px' }}
            >
              📊 Sales Performance
            </button>
            <button 
              onClick={() => onLoadDemoData('students')}
              className="glass-btn"
              style={{ padding: '0.5rem 1rem', fontSize: '0.8rem', borderRadius: '10px' }}
            >
              🎓 Student Grades
            </button>
            <button 
              onClick={() => onLoadDemoData('gadgets')}
              className="glass-btn"
              style={{ padding: '0.5rem 1rem', fontSize: '0.8rem', borderRadius: '10px' }}
            >
              🔌 Gadget Sales
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
