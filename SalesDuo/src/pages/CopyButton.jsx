import React from 'react';

export default function CopyButton({ text }) {
  const copy = async () => {
    await navigator.clipboard.writeText(text || '');
    alert('Copied!');
  };
  return <button onClick={copy} className="copy-btn">Copy</button>;
}

