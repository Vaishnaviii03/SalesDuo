import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';

const History = () => {
  const { asin } = useParams();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchHistory = async () => {
      setLoading(true);
      setError(null);

      if (!asin) {
        setError("ASIN not provided in the URL.");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`/api/optimizations/${asin}`);
        const data = await response.json();

        if (response.ok && data.success) {
          setHistory(Array.isArray(data.history) ? data.history : []);
        } else {
          setError(data.error || "Failed to load optimization history. (Check backend connection)");
        }
      } catch (err) {
        console.error("Fetch error:", err);
        setError("Could not connect to the API server. Ensure the Express server is running.");
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [asin]);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    });
  };

  const styles = {
    container: { padding: '2rem', maxWidth: '80rem', margin: '1rem auto', background: '#fff', borderRadius: '1rem', boxShadow: '0 10px 25px rgba(0,0,0,0.05)' },
    header: { textAlign: 'center', marginBottom: '2rem', borderBottom: '1px solid #e5e7eb', paddingBottom: '1rem' },
    title: { fontSize: '2rem', fontWeight: 800, color: '#111827' },
    subtitle: { marginTop: '0.5rem', fontSize: '1.125rem', fontWeight: 300, color: '#6b7280' },
    asinBadge: { display: 'inline-block', marginLeft: '0.5rem', padding: '0.25rem 0.75rem', backgroundColor: '#eef2ff', color: '#4f46e5', borderRadius: '9999px', border: '1px solid #c7d2fe', fontFamily: 'monospace' },
    backLink: { display: 'inline-block', marginTop: '1rem', color: '#4f46e5', fontWeight: 500, textDecoration: 'underline' },
    listItem: { background: '#fff', padding: '1.25rem', borderRadius: '1rem', boxShadow: '0 4px 10px rgba(0,0,0,0.1)', marginBottom: '1.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', borderLeft: '0.5rem solid #6366f1', transition: 'all 0.3s ease' },
    listItemHover: { boxShadow: '0 10px 25px rgba(0,0,0,0.15)', transform: 'scale(1.02)' },
    versionBadge: { display: 'inline-block', padding: '0.25rem 0.75rem', fontSize: '0.75rem', fontWeight: 'bold', borderRadius: '9999px', backgroundColor: '#c7d2fe', color: '#4f46e5', marginRight: '0.5rem' },
    optimizedTitle: { fontSize: '1.125rem', fontWeight: 800, color: '#111827', marginTop: '0.5rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
    date: { fontSize: '0.75rem', color: '#6b7280', marginTop: '0.25rem', display: 'flex', alignItems: 'center' },
    modelBadge: { fontSize: '0.875rem', backgroundColor: '#e5e7eb', padding: '0.25rem 0.75rem', borderRadius: '0.5rem', fontWeight: 500 },
    viewButton: { padding: '0.5rem 1.25rem', backgroundColor: '#6366f1', color: '#fff', borderRadius: '0.75rem', fontWeight: 600, textDecoration: 'none', transition: 'all 0.2s ease', display: 'inline-block', marginLeft: '1rem' },
    emptyState: { textAlign: 'center', padding: '2rem', backgroundColor: '#eef2ff', border: '1px solid #c7d2fe', borderRadius: '1.5rem', color: '#4f46e5' },
    loading: { display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', minHeight: '80vh', background: '#f3f4f6' },
    errorBox: { padding: '2rem', maxWidth: '28rem', margin: '2rem auto', backgroundColor: '#fee2e2', border: '2px solid #f87171', borderRadius: '1rem', color: '#b91c1c' }
  };

  if (loading) {
    return (
      <div style={styles.loading}>
        <svg className="animate-spin" style={{ height: '2rem', width: '2rem', color: '#6366f1', marginBottom: '0.75rem' }} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <div style={{ fontSize: '1.25rem', fontWeight: 500, color: '#6366f1' }}>Fetching optimization records...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.errorBox}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800, display: 'flex', alignItems: 'center', marginBottom: '0.75rem' }}>⚠ Failed to Load History</h1>
        <p><strong>ASIN:</strong> <span style={{ fontFamily: 'monospace', background: '#e5e7eb', padding: '0.25rem 0.5rem', borderRadius: '0.25rem' }}>{asin}</span></p>
        <p style={{ marginTop: '1rem' }}>{error}</p>
        <Link to="/" style={{ marginTop: '1.5rem', display: 'inline-block', color: '#6366f1', fontWeight: 600, textDecoration: 'underline' }}>← Return to Home</Link>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.title}>Product Optimization History</h1>
        <p style={styles.subtitle}>
          Records for ASIN: <span style={styles.asinBadge}>{asin}</span>
        </p>
      </header>

      <Link to="/" style={styles.backLink}>← Back to New Optimization</Link>

      {history.length === 0 ? (
        <div style={styles.emptyState}>
          <p style={{ fontWeight: 800, fontSize: '1.5rem' }}>Clean Slate!</p>
          <p style={{ marginTop: '0.5rem' }}>No optimization history found for this ASIN yet. Use the home page to start your first analysis!</p>
        </div>
      ) : (
        <ul style={{ marginTop: '1.5rem' }}>
          {history.map((record, index) => (
            <li key={record.id} style={styles.listItem}>
              <div style={{ flex: 1, minWidth: 0, marginBottom: '0.75rem', paddingRight: '1rem' }}>
                <span style={styles.versionBadge}>Version #{history.length - index}</span>
                <h3 style={styles.optimizedTitle} title={record.optimized_title}>{record.optimized_title}</h3>
                <p style={styles.date}>
                  {formatDate(record.created_at)}
                </p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <span style={styles.modelBadge}>Model: {record.model_used.split(' ')[0]}</span>
                <Link to={`/result/${asin}/${record.id}`} style={styles.viewButton}>View Details</Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default History;
