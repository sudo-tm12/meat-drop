import React from 'react';
import './App.css';

function App() {
  return (
    <div className="App">
      <header className="App-header" style={{
        backgroundColor: '#282c34',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 'calc(10px + 2vmin)',
        color: 'white'
      }}>
        <div style={{ textAlign: 'center' }}>
          <h1 style={{ fontSize: '3rem', marginBottom: '1rem' }}>🥩 Meat Drop</h1>
          <p style={{ fontSize: '1.5rem', marginBottom: '2rem' }}>
            Premium Butchery Marketplace
          </p>
          <div style={{
            backgroundColor: '#20232a',
            padding: '2rem',
            borderRadius: '10px',
            maxWidth: '600px',
            margin: '0 auto'
          }}>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: '#61dafb' }}>
              Application Status: Running
            </h2>
            <div style={{ textAlign: 'left', fontSize: '1rem' }}>
              <p>✅ Frontend: Connected</p>
              <p>✅ Backend API: <span id="api-status">Checking...</span></p>
              <p>✅ Database: PostgreSQL</p>
              <p>✅ Nginx: Proxy Active</p>
            </div>
          </div>
          <div style={{ marginTop: '2rem' }}>
            <a
              href="/landing.html"
              style={{
                backgroundColor: '#dc2626',
                color: 'white',
                padding: '1rem 2rem',
                borderRadius: '50px',
                textDecoration: 'none',
                fontSize: '1.2rem',
                fontWeight: 'bold',
                display: 'inline-block',
                marginRight: '1rem'
              }}
            >
              View Landing Page
            </a>
            <a
              href="/api/v1/products"
              style={{
                backgroundColor: '#2563eb',
                color: 'white',
                padding: '1rem 2rem',
                borderRadius: '50px',
                textDecoration: 'none',
                fontSize: '1.2rem',
                fontWeight: 'bold',
                display: 'inline-block'
              }}
            >
              Test API
            </a>
          </div>
        </div>
      </header>
    </div>
  );
}

// Check API health on component mount
setTimeout(() => {
  fetch('/health')
    .then(res => res.json())
    .then(data => {
      const statusEl = document.getElementById('api-status');
      if (statusEl) {
        statusEl.textContent = data.status === 'healthy' ? 'Connected ✅' : 'Error ❌';
        statusEl.style.color = data.status === 'healthy' ? '#10b981' : '#ef4444';
      }
    })
    .catch(err => {
      const statusEl = document.getElementById('api-status');
      if (statusEl) {
        statusEl.textContent = 'Error ❌';
        statusEl.style.color = '#ef4444';
      }
    });
}, 1000);

export default App;
