import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import LandingPage from './components/LandingPage';
import UploadCard from './components/UploadCard';
import TablePreview from './components/TablePreview';
import ChartWorkspace from './components/ChartWorkspace';
import InsightsPanel from './components/InsightsPanel';
import { parseFile } from './utils/dataParser';
import { FileSpreadsheet, Layers, PieChart } from 'lucide-react';

export default function App() {
  // Global App States
  const [theme, setTheme] = useState('dark');
  const [activeFile, setActiveFile] = useState(null);
  const [data, setData] = useState([]);
  const [columns, setColumns] = useState([]);
  const [activeTab, setActiveTab] = useState('table');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Controls Landing vs Workspace view
  const [showWorkspace, setShowWorkspace] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);

  // Sync Dark/Light Mode Theme to Document element
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  // Mock Datasets Generators
  const getMockData = (type) => {
    switch (type) {
      case 'sales':
        return {
          filename: 'company_q4_sales_report.csv',
          data: [
            { Month: 'January', Revenue: 42000, Transactions: 520, AvgBasket: 80.7, Region: 'North' },
            { Month: 'February', Revenue: 38000, Transactions: 480, AvgBasket: 79.1, Region: 'North' },
            { Month: 'March', Revenue: 51000, Transactions: 610, AvgBasket: 83.6, Region: 'North' },
            { Month: 'April', Revenue: 49000, Transactions: 590, AvgBasket: 83.0, Region: 'South' },
            { Month: 'May', Revenue: 62000, Transactions: 740, AvgBasket: 83.7, Region: 'South' },
            { Month: 'June', Revenue: 58000, Transactions: 700, AvgBasket: 82.8, Region: 'South' },
            { Month: 'July', Revenue: 65000, Transactions: 790, AvgBasket: 82.2, Region: 'East' },
            { Month: 'August', Revenue: 68000, Transactions: 820, AvgBasket: 82.9, Region: 'East' },
            { Month: 'September', Revenue: 72000, Transactions: 850, AvgBasket: 84.7, Region: 'East' },
            { Month: 'October', Revenue: 78000, Transactions: 910, AvgBasket: 85.7, Region: 'West' },
            { Month: 'November', Revenue: 85000, Transactions: 1020, AvgBasket: 83.3, Region: 'West' },
            { Month: 'December', Revenue: 95000, Transactions: 1150, AvgBasket: 82.6, Region: 'West' }
          ],
          columns: [
            { name: 'Month', type: 'categorical' },
            { name: 'Revenue', type: 'numeric' },
            { name: 'Transactions', type: 'numeric' },
            { name: 'AvgBasket', type: 'numeric' },
            { name: 'Region', type: 'categorical' }
          ]
        };
      case 'students':
        return {
          filename: 'spring_2026_exam_grades.xlsx',
          data: [
            { Name: 'Alex Carter', Math: 88, Science: 92, English: 85, Grade: '10th', Status: 'Pass' },
            { Name: 'Bella Gomez', Math: 94, Science: 89, English: 95, Grade: '10th', Status: 'Pass' },
            { Name: 'Chris Evans', Math: 56, Science: 64, English: 70, Grade: '11th', Status: 'Fail' },
            { Name: 'Diana Prince', Math: 99, Science: 98, English: 96, Grade: '12th', Status: 'Pass' },
            { Name: 'Ethan Hunt', Math: 72, Science: 75, English: 81, Grade: '11th', Status: 'Pass' },
            { Name: 'Fiona Gallagher', Math: 81, Science: 83, English: 78, Grade: '10th', Status: 'Pass' },
            { Name: 'George Clark', Math: 49, Science: 52, English: 60, Grade: '12th', Status: 'Fail' },
            { Name: 'Hannah Abbott', Math: 87, Science: 90, English: 92, Grade: '11th', Status: 'Pass' },
            { Name: 'Ian Somer', Math: 91, Science: 94, English: 89, Grade: '12th', Status: 'Pass' },
            { Name: 'Jack Ryan', Math: 78, Science: 80, English: 74, Grade: '10th', Status: 'Pass' },
            { Name: 'Kara Danvers', Math: 96, Science: 97, English: 94, Grade: '11th', Status: 'Pass' },
            { Name: 'Liam Neeson', Math: 68, Science: 71, English: 65, Grade: '12th', Status: 'Pass' }
          ],
          columns: [
            { name: 'Name', type: 'categorical' },
            { name: 'Math', type: 'numeric' },
            { name: 'Science', type: 'numeric' },
            { name: 'English', type: 'numeric' },
            { name: 'Grade', type: 'categorical' },
            { name: 'Status', type: 'categorical' }
          ]
        };
      case 'gadgets':
        return {
          filename: 'retail_tech_gadgets.xlsx',
          data: [
            { Category: 'Phones', Product: 'CyberPhone 15 Pro', Units: 450, Price: 999, Sales: 449550, Rating: 4.8 },
            { Category: 'Phones', Product: 'NeonLite Fold', Units: 210, Price: 1299, Sales: 272790, Rating: 4.5 },
            { Category: 'Laptops', Product: 'QuantumBook 14', Units: 180, Price: 1499, Sales: 269820, Rating: 4.7 },
            { Category: 'Laptops', Product: 'Veloce Air 13', Units: 310, Price: 899, Sales: 278690, Rating: 4.2 },
            { Category: 'Audio', Product: 'AuraPods Pro', Units: 1200, Price: 199, Sales: 238800, Rating: 4.6 },
            { Category: 'Audio', Product: 'Acoustic Studio Max', Units: 400, Price: 349, Sales: 139600, Rating: 4.9 },
            { Category: 'Wearables', Product: 'Synapse Watch 4', Units: 850, Price: 299, Sales: 254150, Rating: 4.4 },
            { Category: 'Wearables', Product: 'Pulse band Slim', Units: 1450, Price: 99, Sales: 143550, Rating: 4.0 },
            { Category: 'Accessories', Product: 'MagGrip Stand Charger', Units: 2100, Price: 49, Sales: 102900, Rating: 4.3 },
            { Category: 'Accessories', Product: 'OmniCable MultiPack', Units: 3400, Price: 19, Sales: 64600, Rating: 4.1 }
          ],
          columns: [
            { name: 'Category', type: 'categorical' },
            { name: 'Product', type: 'categorical' },
            { name: 'Units', type: 'numeric' },
            { name: 'Price', type: 'numeric' },
            { name: 'Sales', type: 'numeric' },
            { name: 'Rating', type: 'numeric' }
          ]
        };
      default:
        return null;
    }
  };

  // Pre-load demo dataset
  const handleLoadDemo = (type) => {
    setLoading(true);
    setError(null);
    
    setTimeout(() => {
      const demo = getMockData(type);
      if (demo) {
        setData(demo.data);
        setColumns(demo.columns);
        setActiveFile({ name: demo.filename, size: 4096 });
        setShowWorkspace(true);
        setActiveTab('table');
        setShowUploadModal(false);
      } else {
        setError('Failed to load selected template.');
      }
      setLoading(false);
    }, 600); // Slight delay for beautiful glass loading ring effect!
  };

  // Handle uploaded Excel or CSV file
  const handleFileSelect = async (file, manualError = null) => {
    if (manualError) {
      setError(manualError);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await parseFile(file);
      if (result.error) {
        setError(result.error);
      } else {
        setData(result.data);
        setColumns(result.columns);
        setActiveFile(file);
        setShowWorkspace(true);
        setActiveTab('table');
        setShowUploadModal(false);
      }
    } catch (err) {
      setError('An unexpected error occurred while parsing the dataset: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Reset the active dataset and return to Landing screen
  const handleReset = () => {
    setData([]);
    setColumns([]);
    setActiveFile(null);
    setShowWorkspace(false);
    setShowUploadModal(false);
    setError(null);
  };

  // Render the Landing Page or the main Dashboard workspace
  if (!showWorkspace) {
    return (
      <div className="landing-screen-wrapper">
        {showUploadModal ? (
          // Intermediate full-screen uploading workspace page
          <div className="animate-fade-in" style={{
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2rem'
          }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 800, marginBottom: '1rem', background: 'linear-gradient(135deg, var(--chart-cyan) 0%, var(--accent-primary) 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Connect Your Sheet
            </h2>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '2rem', textAlign: 'center', maxWidth: '400px' }}>
              Upload your own file or click cancel to go back to DataPilot showcase.
            </p>
            <UploadCard 
              onFileSelect={handleFileSelect} 
              onLoadDemoData={handleLoadDemo} 
              isLoading={loading} 
              error={error} 
            />
            {!loading && (
              <button 
                onClick={() => { setShowUploadModal(false); setError(null); }}
                style={{
                  background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '0.9rem', cursor: 'pointer', marginTop: '2rem', fontWeight: 600
                }}
              >
                ← Back to Showcase
              </button>
            )}
          </div>
        ) : (
          <LandingPage 
            onUploadClick={() => setShowUploadModal(true)} 
            onLoadDemoData={handleLoadDemo} 
          />
        )}
      </div>
    );
  }

  // Active Main Workspace Layout
  return (
    <div className="app-container">
      {/* 1. Left Sidebar Navigation panel */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        theme={theme} 
        toggleTheme={toggleTheme}
        activeFile={activeFile}
        rowCount={data.length}
        colCount={columns.length}
        onReset={handleReset}
      />

      {/* 2. Right Workspace contents */}
      <main className="main-content">
        
        {/* Top Navbar */}
        <Navbar 
          activeTab={activeTab} 
          activeFile={activeFile} 
          onReset={handleReset}
          rowCount={data.length}
        />

        {/* Tab content routes */}
        <div style={{ flex: 1 }}>
          {activeTab === 'table' && (
            <TablePreview data={data} columns={columns} />
          )}

          {activeTab === 'visualize' && (
            <ChartWorkspace data={data} columns={columns} />
          )}
        </div>

      </main>
    </div>
  );
}
