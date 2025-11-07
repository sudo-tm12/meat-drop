import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import './App.css';

// Import components
import ProductListing from './components/ProductListing';
import VirtualBlockman from './components/VirtualBlockman';
import Checkout from './components/Checkout';
import OrderTracking from './components/OrderTracking';
import CustomerAccount from './components/CustomerAccount';
import ButcheryDashboard from './components/ButcheryDashboard';
import AdminDashboard from './components/AdminDashboard';

// Navigation Component
function Navigation() {
  const location = useLocation();
  const [apiStatus, setApiStatus] = useState('Checking...');

  useEffect(() => {
    fetch('/health')
      .then(res => res.json())
      .then(data => {
        setApiStatus(data.status === 'healthy' ? '✅ Connected' : '❌ Error');
      })
      .catch(() => {
        setApiStatus('❌ Error');
      });
  }, []);

  const navStyle = {
    backgroundColor: '#1e293b',
    padding: '1rem 2rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
  };

  const logoStyle = {
    fontSize: '1.5rem',
    fontWeight: 'bold',
    color: 'white',
    textDecoration: 'none'
  };

  const navLinksStyle = {
    display: 'flex',
    gap: '1rem',
    alignItems: 'center'
  };

  const linkStyle = (path) => ({
    color: location.pathname === path ? '#ef4444' : 'white',
    textDecoration: 'none',
    padding: '0.5rem 1rem',
    borderRadius: '0.5rem',
    backgroundColor: location.pathname === path ? 'rgba(239, 68, 68, 0.1)' : 'transparent',
    transition: 'all 0.2s'
  });

  const statusStyle = {
    fontSize: '0.875rem',
    color: '#94a3b8',
    marginLeft: '1rem'
  };

  return (
    <nav style={navStyle}>
      <Link to="/" style={logoStyle}>🥩 Meat Drop</Link>
      <div style={navLinksStyle}>
        <Link to="/products" style={linkStyle('/products')}>Products</Link>
        <Link to="/blockman" style={linkStyle('/blockman')}>Virtual Blockman</Link>
        <Link to="/orders" style={linkStyle('/orders')}>Orders</Link>
        <Link to="/account" style={linkStyle('/account')}>Account</Link>
        <Link to="/butchery" style={linkStyle('/butchery')}>Butchery</Link>
        <Link to="/admin" style={linkStyle('/admin')}>Admin</Link>
        <span style={statusStyle}>API: {apiStatus}</span>
      </div>
    </nav>
  );
}

// Home/Welcome Component
function Home() {
  return (
    <div style={{
      minHeight: 'calc(100vh - 70px)',
      backgroundColor: '#f8fafc',
      padding: '3rem 2rem'
    }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', textAlign: 'center' }}>
        <h1 style={{ fontSize: '3rem', marginBottom: '1rem', color: '#1e293b' }}>
          Welcome to Meat Drop
        </h1>
        <p style={{ fontSize: '1.25rem', color: '#64748b', marginBottom: '2rem' }}>
          South Africa's Premium Butchery Marketplace
        </p>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '2rem',
          marginTop: '3rem'
        }}>
          <Link to="/products" style={{ textDecoration: 'none' }}>
            <div style={{
              backgroundColor: 'white',
              padding: '2rem',
              borderRadius: '1rem',
              boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
              transition: 'transform 0.2s',
              cursor: 'pointer'
            }} onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
               onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🥩</div>
              <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem', color: '#1e293b' }}>Browse Products</h3>
              <p style={{ color: '#64748b' }}>Explore premium cuts from local butcheries</p>
            </div>
          </Link>

          <Link to="/blockman" style={{ textDecoration: 'none' }}>
            <div style={{
              backgroundColor: 'white',
              padding: '2rem',
              borderRadius: '1rem',
              boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
              transition: 'transform 0.2s',
              cursor: 'pointer'
            }} onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
               onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔪</div>
              <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem', color: '#1e293b' }}>Virtual Blockman</h3>
              <p style={{ color: '#64748b' }}>Customize your cuts with precision</p>
            </div>
          </Link>

          <Link to="/orders" style={{ textDecoration: 'none' }}>
            <div style={{
              backgroundColor: 'white',
              padding: '2rem',
              borderRadius: '1rem',
              boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
              transition: 'transform 0.2s',
              cursor: 'pointer'
            }} onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
               onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📦</div>
              <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem', color: '#1e293b' }}>Track Orders</h3>
              <p style={{ color: '#64748b' }}>Monitor your deliveries in real-time</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}

function App() {
  return (
    <Router>
      <div className="App">
        <Navigation />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<ProductListing />} />
          <Route path="/blockman" element={<VirtualBlockman />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/orders" element={<OrderTracking />} />
          <Route path="/account" element={<CustomerAccount />} />
          <Route path="/butchery" element={<ButcheryDashboard />} />
          <Route path="/admin" element={<AdminDashboard />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
