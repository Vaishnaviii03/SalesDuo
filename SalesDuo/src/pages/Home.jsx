import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function Home() {
  const [asin, setAsin] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const submit = async () => {
    setError('');
    if (!/^[A-Za-z0-9]{10}$/.test(asin)) {
      return setError('Enter a valid 10-character ASIN');
    }

    setLoading(true);
    try {
      const res = await axios.post('/api/optimiz', {
        asin: asin.toUpperCase(),
        tld: 'com',
      });

      const optimizationId = res.data.optimizationId;
      if (!optimizationId) {
        throw new Error('Backend did not return an optimization ID.');
      }

      navigate(`/result/${asin.toUpperCase()}/${optimizationId}`);
    } catch (err) {
      console.error("Optimization failed:", err);
      setError(err.response?.data?.error || err.message || 'Failed to optimize');
    } finally {
      setLoading(false);
    }
  };

  const styles = {
    container: {
      maxWidth: '480px',
      margin: '4rem auto',
      padding: '2rem',
      backgroundColor: '#ffffff',
      borderRadius: '1.5rem',
      boxShadow: '0 20px 50px rgba(0,0,0,0.08)',
      textAlign: 'center',
      fontFamily: "'Inter', sans-serif",
    },
    title: {
      fontSize: '2rem',
      fontWeight: 800,
      color: '#1f2937',
      marginBottom: '2rem',
    },
    input: {
      width: '100%',
      padding: '0.75rem 1rem',
      fontSize: '1rem',
      borderRadius: '0.75rem',
      border: '1px solid #d1d5db',
      outline: 'none',
      marginBottom: '1rem',
      transition: 'all 0.3s ease',
    },
    inputFocus: {
      borderColor: '#6366f1',
      boxShadow: '0 0 0 3px rgba(99, 102, 241, 0.2)',
    },
    button: {
      width: '100%',
      padding: '0.75rem 1rem',
      fontSize: '1rem',
      fontWeight: 600,
      color: '#ffffff',
      background: 'linear-gradient(90deg, #6366f1, #4f46e5)',
      border: 'none',
      borderRadius: '0.75rem',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
    },
    buttonDisabled: {
      opacity: 0.6,
      cursor: 'not-allowed',
    },
    error: {
      color: '#b91c1c',
      backgroundColor: '#fee2e2',
      padding: '0.75rem 1rem',
      borderRadius: '0.75rem',
      marginTop: '1rem',
      fontWeight: 500,
    },
    tip: {
      marginTop: '1.5rem',
      fontSize: '0.875rem',
      color: '#6b7280',
    },
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>SalesDuo — Amazon Listing Optimizer</h1>
      <input
        value={asin}
        onChange={(e) => setAsin(e.target.value)}
        placeholder="Enter ASIN (10 chars)"
        maxLength={10}
        style={styles.input}
        onFocus={(e) => e.target.style.borderColor = '#6366f1'}
        onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
      />
      <button
        onClick={submit}
        disabled={loading}
        style={loading ? {...styles.button, ...styles.buttonDisabled} : styles.button}
      >
        {loading ? 'Optimizing...' : 'Optimize'}
      </button>
      {error && <div style={styles.error}>{error}</div>}
      <p style={styles.tip}>Tip: Use a valid ASIN. This demo scrapes Amazon pages.</p>
    </div>
  );
}
