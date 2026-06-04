import React, { useState, useEffect, useRef } from 'react';
import api from './services/api';
import Sidebar from './components/Sidebar';
import Filters from './components/Filters';
import KpiCards from './components/KpiCards';
import Charts from './components/Charts';
import DataTable from './components/DataTable';
import Insights from './components/Insights';
import UploadModal from './components/UploadModal';
import AuthView from './components/AuthView';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { Sun, Moon, Download, Camera, Loader2, RefreshCcw } from 'lucide-react';

export default function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark-theme');
  
  // Dynamic filter state
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    category: '',
    region: '',
    customerSegment: '',
    salesRep: '',
    search: ''
  });

  // Analytics states
  const [kpis, setKpis] = useState({
    totalRevenue: 0,
    totalSales: 0,
    totalOrders: 0,
    avgOrderValue: 0,
    monthlyGrowthRate: 0,
    topSellingProduct: 'N/A',
    topSellingProductRevenue: 0,
    bestPerformingRegion: 'N/A',
    bestPerformingRegionRevenue: 0
  });
  
  const [chartData, setChartData] = useState({
    revenueTrend: [],
    categoryRevenue: [],
    regionSales: [],
    topProducts: []
  });

  const [insights, setInsights] = useState([]);
  
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [pdfGenerating, setPdfGenerating] = useState(false);
  const [captureGenerating, setCaptureGenerating] = useState(false);

  const dashboardRef = useRef(null);

  // Check login on startup
  useEffect(() => {
    checkAuth();
  }, []);

  // Fetch metrics when filters change
  useEffect(() => {
    if (user && activeTab === 'dashboard') {
      fetchDashboardAnalytics();
    }
  }, [filters, refreshTrigger, user, activeTab]);

  const checkAuth = async () => {
    const token = localStorage.getItem('sales_dashboard_token');
    if (!token) {
      setAuthLoading(false);
      return;
    }
    
    try {
      const res = await api.get('/auth/me');
      setUser(res.data);
    } catch (err) {
      console.error('Session verification failed:', err);
      localStorage.removeItem('sales_dashboard_token');
    } finally {
      setAuthLoading(false);
    }
  };

  const fetchDashboardAnalytics = async () => {
    try {
      setLoadingAnalytics(true);
      const params = { ...filters };
      
      const [kpiRes, chartRes, insightRes] = await Promise.all([
        api.get('/analytics/kpis', { params }),
        api.get('/analytics/charts', { params }),
        api.get('/analytics/insights', { params })
      ]);

      if (kpiRes.data.success) setKpis(kpiRes.data.kpis);
      if (chartRes.data.success) setChartData(chartRes.data.charts);
      if (insightRes.data.success) setInsights(insightRes.data.insights);
    } catch (error) {
      console.error('Failed to load dashboard analytics:', error);
    } finally {
      setLoadingAnalytics(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('sales_dashboard_token');
    setUser(null);
  };

  const toggleTheme = () => {
    const nextTheme = theme === 'dark-theme' ? 'light-theme' : 'dark-theme';
    setTheme(nextTheme);
    localStorage.setItem('theme', nextTheme);
  };

  // 1. PDF Report Export
  const exportPDF = async () => {
    if (!dashboardRef.current) return;
    try {
      setPdfGenerating(true);
      // Wait momentarily to ensure UI is clean
      await new Promise(resolve => setTimeout(resolve, 300));
      
      const element = dashboardRef.current;
      
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: theme === 'dark-theme' ? '#0b0f19' : '#f8fafc',
        logging: false
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 210; // A4 size width in mm
      const pageHeight = 295; // A4 size height in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(`Sales_Analytics_Report_${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (error) {
      console.error('Failed to export PDF:', error);
      alert('Error occurred while generating PDF report.');
    } finally {
      setPdfGenerating(false);
    }
  };

  // 2. Screenshot Export
  const exportScreenshot = async () => {
    if (!dashboardRef.current) return;
    try {
      setCaptureGenerating(true);
      await new Promise(resolve => setTimeout(resolve, 300));
      
      const element = dashboardRef.current;
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: theme === 'dark-theme' ? '#0b0f19' : '#f8fafc',
        logging: false
      });
      
      const imgData = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = imgData;
      link.download = `Sales_Dashboard_Mockup_${new Date().toISOString().split('T')[0]}.png`;
      link.click();
    } catch (error) {
      console.error('Failed to export image mockup:', error);
      alert('Error occurred while capturing dashboard image.');
    } finally {
      setCaptureGenerating(false);
    }
  };

  if (authLoading) {
    return (
      <div style={{ display: 'flex', width: '100vw', height: '100vh', justifyContent: 'center', alignItems: 'center', backgroundColor: '#0b0f19', color: '#f9fafb' }}>
        <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
          <Loader2 size={40} className="loading-spinner" />
          <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Loading Security Context...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className={theme}>
        <AuthView onAuthSuccess={(u) => setUser(u)} />
      </div>
    );
  }

  return (
    <div className={`app-container ${theme}`}>
      {/* Sidebar Navigation */}
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} user={user} onLogout={handleLogout} />

      {/* Main Panel Content */}
      <main className="main-content">
        {/* Upper Dashboard Header */}
        <header className="top-header">
          <div className="header-title">
            <h1>Sales & Revenue Analysis</h1>
            <p>Welcome back, {user.username} • Live data stream analytics</p>
          </div>
          
          <div className="header-controls">
            {activeTab === 'dashboard' && (
              <>
                <button
                  onClick={() => setRefreshTrigger(p => p + 1)}
                  className="btn btn-secondary btn-icon-only"
                  title="Refresh Data"
                  disabled={loadingAnalytics}
                >
                  <RefreshCcw size={16} className={loadingAnalytics ? 'loading-spinner' : ''} />
                </button>
                <button
                  onClick={exportPDF}
                  className="btn btn-secondary"
                  disabled={pdfGenerating}
                  style={{ gap: '0.375rem', fontSize: '0.85rem' }}
                >
                  {pdfGenerating ? <Loader2 size={14} className="loading-spinner" /> : <Download size={14} />}
                  <span>{pdfGenerating ? 'Printing Report...' : 'PDF Report'}</span>
                </button>
                <button
                  onClick={exportScreenshot}
                  className="btn btn-secondary"
                  disabled={captureGenerating}
                  style={{ gap: '0.375rem', fontSize: '0.85rem' }}
                >
                  {captureGenerating ? <Loader2 size={14} className="loading-spinner" /> : <Camera size={14} />}
                  <span>{captureGenerating ? 'Capturing...' : 'Capture'}</span>
                </button>
              </>
            )}
            
            <button
              onClick={toggleTheme}
              className="btn btn-secondary btn-icon-only"
              title={theme === 'dark-theme' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
            >
              {theme === 'dark-theme' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>
        </header>

        {/* Content Tabs */}
        {activeTab === 'dashboard' && (
          <div id="dashboard-capture" ref={dashboardRef}>
            {/* 1. Dynamic Filters Section */}
            <Filters filters={filters} setFilters={setFilters} onRefresh={refreshTrigger} />
            
            {/* 2. KPI Statistics Deck */}
            <KpiCards kpis={kpis} loading={loadingAnalytics} />
            
            {/* 3. Automated Business Insights Panels */}
            <Insights insights={insights} loading={loadingAnalytics} />
            
            {/* 4. Graphical Visualizations */}
            <Charts data={chartData} loading={loadingAnalytics} />
          </div>
        )}

        {activeTab === 'data' && (
          <div>
            <Filters filters={filters} setFilters={setFilters} onRefresh={refreshTrigger} />
            <DataTable filters={filters} refreshTrigger={refreshTrigger} />
          </div>
        )}

        {activeTab === 'upload' && (
          <UploadModal onUploadSuccess={() => setRefreshTrigger(p => p + 1)} />
        )}
      </main>
    </div>
  );
}
