import React, { useState, useRef } from 'react';
import api from '../services/api';
import confetti from 'canvas-confetti';
import { UploadCloud, FileSpreadsheet, AlertCircle, CheckCircle, FileText, ArrowRight } from 'lucide-react';

export default function UploadModal({ onUploadSuccess }) {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  
  const fileInputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const validateAndSetFile = (selectedFile) => {
    setError('');
    setResult(null);
    const ext = selectedFile.name.split('.').pop().toLowerCase();
    if (['csv', 'xlsx', 'xls'].includes(ext)) {
      setFile(selectedFile);
    } else {
      setError('Unsupported file type. Please upload a .csv, .xls, or .xlsx file.');
      setFile(null);
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setError('');
    setLoading(true);
    setProgress(20);

    const formData = new FormData();
    formData.append('file', file);

    try {
      setProgress(50);
      const res = await api.post('/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      setProgress(100);
      if (res.data.success) {
        setResult(res.data);
        
        // Trigger confetti celebration!
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.6 }
        });
        
        // Notify parent to refresh analytical charts
        onUploadSuccess();
      }
    } catch (err) {
      console.error('File upload failed:', err);
      setError(err.response?.data?.message || 'Error occurred while uploading file. Check column structures.');
    } finally {
      setLoading(false);
    }
  };

  const triggerDownloadTemplate = () => {
    // Open template download endpoint
    const url = 'http://localhost:5000/api/template/download';
    // We fetch with token or just create a temporary link with token query or let the browser download it
    // Since template download is a public endpoint, we can open it directly!
    window.open(url, '_blank');
  };

  return (
    <div className="dashboard-grid" style={{ gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
      
      {/* Upload Drag & Drop Panel */}
      <div className="glass-card animated-item" style={{ padding: '2rem' }}>
        <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.5rem', fontFamily: 'var(--font-display)' }}>
          Import Datasets
        </h3>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
          Upload transaction sheets to feed the database. Supports CSV and Excel spreadsheets.
        </p>

        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current.click()}
          style={{
            border: `2px dashed ${dragActive ? 'var(--primary)' : 'var(--border-color)'}`,
            borderRadius: 'var(--radius-md)',
            padding: '3rem 2rem',
            textAlign: 'center',
            cursor: 'pointer',
            backgroundColor: dragActive ? 'var(--primary-light)' : 'var(--bg-tertiary)',
            transition: 'all var(--transition-normal)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '1rem',
            marginBottom: '1.5rem'
          }}
        >
          <input
            ref={fileInputRef}
            type="file"
            className="form-control"
            style={{ display: 'none' }}
            accept=".csv, .xlsx, .xls"
            onChange={handleChange}
          />
          
          <div style={{
            background: 'var(--bg-secondary)',
            padding: '1rem',
            borderRadius: '50%',
            color: file ? 'var(--success)' : 'var(--text-muted)',
            boxShadow: 'var(--shadow-sm)'
          }}>
            {file ? <FileSpreadsheet size={32} /> : <UploadCloud size={32} />}
          </div>

          {file ? (
            <div>
              <p style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--text-primary)' }}>{file.name}</p>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                {(file.size / 1024).toFixed(1)} KB
              </p>
            </div>
          ) : (
            <div>
              <p style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--text-primary)' }}>
                Drag and drop your spreadsheet here
              </p>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                or click to browse local files (.csv, .xlsx, .xls)
              </p>
            </div>
          )}
        </div>

        {error && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1rem', background: 'var(--danger-light)', border: '1px solid var(--danger)', borderRadius: 'var(--radius-sm)', color: 'var(--danger)', marginBottom: '1rem', fontSize: '0.85rem' }}>
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {loading && (
          <div style={{ marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
              <span>Uploading and parsing database records...</span>
              <span>{progress}%</span>
            </div>
            <div style={{ width: '100%', height: '6px', background: 'var(--border-color)', borderRadius: '3px', overflow: 'hidden' }}>
              <div style={{ width: `${progress}%`, height: '100%', background: 'var(--grad-primary)', transition: 'width 0.3s ease' }}></div>
            </div>
          </div>
        )}

        {file && !loading && (
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button onClick={handleUpload} className="btn btn-primary" style={{ flex: 1, padding: '0.75rem' }}>
              <span>Process File</span>
              <ArrowRight size={16} />
            </button>
            <button onClick={() => setFile(null)} className="btn btn-secondary" style={{ padding: '0.75rem' }}>
              Cancel
            </button>
          </div>
        )}
      </div>

      {/* Dynamic Status / Actions Side Panel */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        
        {/* Onboarding Template */}
        <div className="glass-card animated-item" style={{ padding: '1.5rem' }}>
          <h4 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.75rem', color: 'var(--text-primary)' }}>
            Get Mock Dataset
          </h4>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: '1.4', marginBottom: '1.25rem' }}>
            Download our standard formatted CSV sales ledger template to populate mock data instantly and test the dashboard filters.
          </p>
          <button onClick={triggerDownloadTemplate} className="btn btn-secondary" style={{ width: '100%', padding: '0.625rem', gap: '0.5rem', fontSize: '0.85rem' }}>
            <Download size={14} />
            <span>Download CSV Template</span>
          </button>
        </div>

        {/* Upload Success Report Logs */}
        {result && (
          <div className="glass-card animated-item" style={{ padding: '1.5rem', border: '1px solid var(--success)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--success)', marginBottom: '1rem', fontWeight: 600, fontSize: '0.95rem' }}>
              <CheckCircle size={18} />
              <span>Import Completed</span>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.85rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Status:</span>
                <span style={{ fontWeight: 600, color: 'var(--success)' }}>Success</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Imported:</span>
                <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{result.importedCount} rows</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Ignored/Invalid:</span>
                <span style={{ fontWeight: 600, color: 'var(--danger)' }}>{result.ignoredCount} rows</span>
              </div>
            </div>

            {result.errors && result.errors.length > 0 && (
              <div style={{ marginTop: '1.25rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '0.5rem' }}>
                  ERROR LOGS:
                </span>
                <div style={{
                  maxHeight: '120px',
                  overflowY: 'auto',
                  background: 'var(--bg-tertiary)',
                  padding: '0.5rem',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.7rem',
                  color: 'var(--danger)',
                  fontFamily: 'monospace',
                  lineHeight: '1.4'
                }}>
                  {result.errors.map((err, i) => (
                    <div key={i} style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.25rem', marginBottom: '0.25rem' }}>
                      {err}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

    </div>
  );
}
