import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams, Link } from "react-router-dom";

// --- START: Inline SVG Icons (Self-Contained) --- 
const ClipboardCopy = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
    <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
  </svg>
);

const Check = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);
// --- END: Inline SVG Icons --- 

// --- START: CopyButton Component (Self-Contained) ---
const copyTextToClipboard = (text) => {
  const textArea = document.createElement("textarea");
  textArea.value = text;
  textArea.style.position = "fixed";
  textArea.style.left = "-9999px";
  textArea.style.top = "0";
  document.body.appendChild(textArea);
  textArea.focus();
  textArea.select();
  try {
    // Note: document.execCommand('copy') is used for broader compatibility in sandboxed environments.
    const successful = document.execCommand('copy');
    document.body.removeChild(textArea);
    return successful;
  } catch (err) {
    console.error('Fallback: Unable to copy', err);
    document.body.removeChild(textArea);
    return false;
  }
};

// Keeping Tailwind classes for minor elements where inline styles are cumbersome, but the key layout/colors are inline CSS
function CopyButton({ text, className = '' }) {
  const [isCopied, setIsCopied] = useState(false);
  const handleCopy = () => {
    if (!text || isCopied) return;
    if (copyTextToClipboard(text)) {
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 1500);
    }
  };
  
  // Use inline styles for button appearance to ensure it works without Tailwind
  const baseStyle = {
    display: 'flex', alignItems: 'center', gap: '4px', padding: '4px 8px', borderRadius: '8px',
    transition: 'all 0.15s', cursor: 'pointer', fontSize: '0.875rem', fontWeight: '500',
    border: '1px solid transparent'
  };

  const normalStyle = { ...baseStyle, color: '#6b7280', backgroundColor: '#f9fafb', ':hover': { color: '#10b981', backgroundColor: '#f3f4f6' } };
  const copiedStyle = { ...baseStyle, color: 'white', backgroundColor: '#10b981', boxShadow: '0 4px 6px rgba(16, 185, 129, 0.2)' };
  const finalStyle = isCopied ? copiedStyle : normalStyle;

  return (
    <button
      onClick={handleCopy}
      disabled={isCopied || !text}
      title={isCopied ? "Copied!" : "Copy to Clipboard"}
      style={{ ...finalStyle, opacity: !text ? 0.5 : 1, cursor: !text ? 'not-allowed' : 'pointer' }}
    >
      {isCopied ? (
        <>
          <Check style={{ width: '16px', height: '16px' }} />
          <span className="hidden sm:inline">Copied!</span>
        </>
      ) : (
        <>
          <ClipboardCopy style={{ width: '16px', height: '16px' }} />
          <span className="hidden sm:inline">Copy</span>
        </>
      )}
    </button>
  );
}
// --- END: CopyButton Component ---


// Main Result Component
export default function Result() {
  const { asin, id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadData() {
      if (!asin || !id) {
        setError("Missing ASIN or Optimization ID.");
        setLoading(false);
        return;
      }
      setLoading(true);
      setError("");
      try {
        const res = await axios.get(`/api/optimizations/${asin}/${id}`);
        const payload = res.data.optimization || res.data;
        setData(payload);
      } catch (err) {
        console.error("Fetch Error:", err);
        setError(err.response?.data?.error || err.message || "Failed to load optimization record.");
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [asin, id]);

  // --- High-Level Stylish Inline Styles ---
  const styles = {
    // Global Container & Background
    body: { backgroundColor: '#f8f7ff', minHeight: '100vh', paddingBottom: '50px' }, // Soft Lavender Background
    contentWrapper: { maxWidth: '1280px', margin: '0 auto', padding: '32px 16px' },
    
    // Header Colors
    mainTitle: { color: '#6366f1', fontWeight: 800 }, // Indigo Accent
    subtext: { color: '#6b7280', fontSize: '0.75rem' },

    // Layout Fixes
    scrollWrapper: { overflowX: 'auto', paddingBottom: '10px' },
    forcedFlex: { display: 'flex', flexWrap: 'nowrap', gap: '32px', minWidth: '950px' },
    
    // Column Styling
    column: { 
      flex: '0 0 50%', padding: '28px', borderRadius: '16px', 
      boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)', 
      height: '100%', 
      transition: 'transform 0.3s, box-shadow 0.3s',
      minHeight: '600px',
    },
    originalColumn: { 
      backgroundColor: 'white', 
      border: '1px solid #e0e7ff', // Light Lavender border
      ':hover': { boxShadow: '0 30px 40px -10px rgba(0, 0, 0, 0.15)' }
    }, 
    optimizedColumn: { 
      backgroundColor: '#fafffd', // Near-white with a hint of mint
      border: '1px solid #a7f3d0', // Light green border
      transform: 'scale(1.02)', // Slightly elevated for attention
      boxShadow: '0 25px 35px -8px rgba(99, 102, 241, 0.2)', // Indigo shadow lift
      minHeight: '600px',
    },
    
    // Section Card Styling
    sectionCard: { 
      backgroundColor: '#ffffff', 
      padding: '16px', borderRadius: '12px', 
      border: '1px solid #f3f4f6', 
      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.06)' 
    },
    optimizedTitle: { fontSize: '1.25rem', fontWeight: 700, color: '#065f46' }, // Dark green for optimized title
    
    // List/Text Styles
    listContainer: { maxHeight: '240px', overflowY: 'auto', paddingRight: '4px', fontSize: '0.9rem' },
    keywordSection: { 
      borderTop: '2px dashed #d1fae5', 
      paddingTop: '16px', 
      marginTop: '16px' 
    },
    linkStyle: { 
      color: '#4f46e5', // Indigo color for primary link
      textDecoration: 'none', 
      fontWeight: 600, 
      transition: 'color 0.2s', 
      // Note: inline styles don't support pseudo-classes like :hover easily in React, but the Tailwind classes (which are still present on the Link component in the original) would handle it if active. Keeping the core color here.
      
    },
    historyLinkStyle: {
        color: '#10b981', // Green accent for secondary link
        textDecoration: 'none', 
        fontWeight: 600, 
        transition: 'color 0.2s', 
    }
  };
  
  // Error and loading messages
  if (loading) return <div style={{...styles.body, textAlign: 'center', paddingTop: '100px', fontSize: '1.5rem', color: styles.mainTitle.color}}>Loading product data...</div>;
  
  if (error) return (
    <div style={{...styles.body, padding: '50px', textAlign: 'center'}}>
      <div style={{...styles.sectionCard, margin: 'auto', maxWidth: '500px', backgroundColor: '#fee2e2', border: '1px solid #fca5a5'}}>
        <p style={{fontSize: '1.25rem', fontWeight: 700, color: '#b91c1c', marginBottom: '1rem'}}>Error retrieving optimization for {asin}:</p>
        <p style={{backgroundColor: '#fef2f2', padding: '1rem', borderRadius: '8px', fontSize: '0.875rem', wordBreak: 'break-word'}}>{error}</p>
        <Link to="/" style={{...styles.linkStyle, display: 'block', marginTop: '1rem'}}>Go Back to Dashboard</Link>
      </div>
    </div>
  );
  
  if (!data) return (
    <div style={{...styles.body, padding: '50px', textAlign: 'center'}}>
      <div style={{...styles.sectionCard, margin: 'auto', maxWidth: '500px', backgroundColor: '#fffbe3', border: '1px solid #fde68a'}}>
        <p style={{fontSize: '1.25rem', fontWeight: 700, color: '#d97706', marginBottom: '1rem'}}>No data found for this record.</p>
        <Link to="/" style={{...styles.linkStyle, display: 'block', marginTop: '1rem'}}>Go Back to Dashboard</Link>
      </div>
    </div>
  );


  const {
    original_title = "N/A",
    original_bullets = [],
    original_description = "No original description available.",
    optimized_title = "N/A",
    optimized_bullets = [],
    optimized_description = "No optimized description available.",
    suggested_keywords = [],
    created_at = new Date(),
    model_used = "Unknown",
  } = data;

  return (
    <div style={styles.body}>
      <div style={styles.contentWrapper}>
        <h1 style={{fontSize: '2.25rem', fontWeight: 900, marginBottom: '0.5rem', textAlign: 'center'}}>
          Optimization Results for ASIN: <span style={styles.mainTitle}>{asin}</span>
        </h1>
        <p style={{...styles.subtext, marginBottom: '2rem', textAlign: 'center'}}>
          Record ID: {id} | Model Used: <span style={{color: '#4b5563', fontFamily: 'monospace'}}>{model_used}</span> | Saved: {new Date(created_at).toLocaleString()}
        </p>

        {/* Layout Wrapper with horizontal scroll */}
        <div style={styles.scrollWrapper}>
          <div style={styles.forcedFlex}>
          
            {/* Original Listing (Left Column) - Style: Clean White/Gray */}
            <div style={{...styles.column, ...styles.originalColumn}}>
              <h2 style={{fontSize: '1.5rem', fontWeight: 700, marginBottom: '1.25rem', color: '#4b5563', borderBottom: '2px solid #e0e7ff', paddingBottom: '0.5rem'}}>
                Original Listing Data
              </h2>
              <div style={{display: 'flex', flexDirection: 'column', gap: '24px'}}>
                <section style={styles.sectionCard}>
                  <h3 style={{fontWeight: 600, color: '#6b7280', marginBottom: '4px'}}>Title</h3>
                  <p style={{fontStyle: 'italic', color: '#1f2937', wordBreak: 'break-word'}}>{original_title}</p>
                </section>

                {original_bullets.length > 0 && (
                  <section style={styles.sectionCard}>
                    <h3 style={{fontWeight: 600, color: '#6b7280', marginBottom: '4px'}}>Bullet Points</h3>
                    <div style={styles.listContainer}>
                      <ul style={{listStyleType: 'disc', paddingLeft: '20px', margin: 0, display: 'flex', flexDirection: 'column', gap: '4px', color: '#374151'}}>
                        {original_bullets.map((b, i) => <li key={i} style={{wordBreak: 'break-word'}}>{b}</li>)}
                      </ul>
                    </div>
                  </section>
                )}

                {original_description && (
                  <section style={styles.sectionCard}>
                    <h3 style={{fontWeight: 600, color: '#6b7280', marginBottom: '4px'}}>Description</h3>
                    <div style={styles.listContainer}>
                      <p style={{color: '#374151'}} dangerouslySetInnerHTML={{ __html: original_description }} />
                    </div>
                  </section>
                )}
              </div>
            </div>

            {/* Optimized Listing (Right Column) - Style: Bright Green Accent */}
            <div style={{...styles.column, ...styles.optimizedColumn}}>
              <h2 style={{fontSize: '1.5rem', fontWeight: 700, marginBottom: '1.25rem', color: '#065f46', borderBottom: '2px solid #a7f3d0', paddingBottom: '0.5rem'}}>
                Optimized Listing (Ready to Use)
              </h2>
              <div style={{display: 'flex', flexDirection: 'column', gap: '24px'}}>
                <section style={{...styles.sectionCard, border: '1px solid #d1fae5'}}>
                  <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px'}}>
                    <h3 style={{fontWeight: 600, color: '#6b7280'}}>Optimized Title</h3>
                    <CopyButton text={optimized_title} />
                  </div>
                  <p style={styles.optimizedTitle}>{optimized_title}</p>
                </section>

                {optimized_bullets.length > 0 && (
                  <section style={{...styles.sectionCard, border: '1px solid #d1fae5'}}>
                    <h3 style={{fontWeight: 600, color: '#6b7280', marginBottom: '4px'}}>Optimized Bullet Points</h3>
                    <div style={styles.listContainer}>
                      <ul style={{listStyleType: 'disc', paddingLeft: '20px', margin: 0, display: 'flex', flexDirection: 'column', gap: '8px', color: '#374151'}}>
                        {optimized_bullets.map((b, i) => (
                          <li key={i} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', wordBreak: 'break-word'}}>
                            <span style={{flex: '1 1 0%', minWidth: '0', paddingRight: '8px'}}>{b}</span>
                            <CopyButton text={b} className="flex-shrink-0" />
                          </li>
                        ))}
                      </ul>
                    </div>
                  </section>
                )}

                {optimized_description && (
                  <section style={{...styles.sectionCard, border: '1px solid #d1fae5'}}>
                    <h3 style={{fontWeight: 600, color: '#6b7280', marginBottom: '4px'}}>Optimized Description</h3>
                    <div style={styles.listContainer}>
                      <p style={{color: '#374151'}} dangerouslySetInnerHTML={{ __html: optimized_description }} />
                    </div>
                  </section>
                )}

                {suggested_keywords.length > 0 && (
                  <section style={styles.keywordSection}>
                    <h4 style={{fontSize: '1rem', fontWeight: 700, color: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px'}}>
                      Suggested Keywords
                      <CopyButton text={suggested_keywords.join(", ")} />
                    </h4>
                    <div style={{...styles.sectionCard, backgroundColor: '#f0fff4', fontSize: '0.75rem', color: '#374151', fontFamily: 'monospace', padding: '10px'}}>
                      {suggested_keywords.join(", ")}
                    </div>
                  </section>
                )}
            </div>
            </div>
          </div>
        </div>

        {/* --- NEW FOOTER NAVIGATION --- */}
        <div style={{textAlign: 'center', marginTop: '3rem', display: 'flex', justifyContent: 'center', gap: '32px'}}>
          <Link to="/" style={{...styles.linkStyle, fontSize: '1.125rem'}}>
            ← Back to Dashboard
          </Link>
          <Link 
            to={`/history/${asin}`} 
            style={{...styles.historyLinkStyle, fontSize: '1.125rem'}}
          >
            Optimization History (ASIN: {asin}) →
          </Link>
        </div>
      </div>
    </div>
  );
}
