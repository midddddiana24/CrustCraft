import React from 'react';
import { Link } from 'react-router-dom';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0A0A0A', color: 'white', padding: '24px', textAlign: 'center' }}>
          <div>
            <div style={{ fontSize: '80px', marginBottom: '24px' }}>😵</div>
            <h1 style={{ fontSize: '32px', fontWeight: 900, marginBottom: '12px' }}>Something went wrong</h1>
            <p style={{ color: 'rgba(255,255,255,0.5)', marginBottom: '32px' }}>An unexpected error occurred. Please try again.</p>
            <Link to="/">
              <button style={{ padding: '14px 32px', borderRadius: '16px', background: 'linear-gradient(135deg, #FF6B35, #F7931E)', color: 'white', fontWeight: 700, fontSize: '16px', border: 'none', cursor: 'pointer' }}>
                Back to Home
              </button>
            </Link>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
