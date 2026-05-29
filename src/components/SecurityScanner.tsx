import { useState } from 'react';

interface SecurityScannerProps {
  currentCode: string;
}

export default function SecurityScanner({ currentCode }: SecurityScannerProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [results, setResults] = useState<string[] | null>(null);
  const [status, setStatus] = useState<'safe' | 'danger' | null>(null);

  const handleScan = async () => {
    if (!currentCode || currentCode.trim() === '') return;
    
    setIsScanning(true);
    setResults(null);
    setStatus(null);

    try {
      // 1. Call your new Node.js server
      const response = await fetch('http://localhost:3000/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          code: currentCode,
          language: 'javascript' // You can make this dynamic later!
        }),
      });

      const data = await response.json();
      
      // 2. Display the real results from the server
      setResults(data.issues);
      setStatus(data.status);
      
    } catch (error) {
      console.error("Scan failed:", error);
      setResults(['❌ Error: Could not connect to Vanguard AI server. Is it running?']);
      setStatus('danger');
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <div style={{ padding: '15px', color: '#ccc', fontSize: '14px' }}>
      <button 
        onClick={handleScan}
        disabled={isScanning || !currentCode}
        style={{ 
          background: isScanning || !currentCode ? '#555' : '#4fc1ff', 
          color: isScanning || !currentCode ? '#aaa' : '#000', 
          fontWeight: 'bold', 
          border: 'none', 
          padding: '10px 12px', 
          cursor: isScanning || !currentCode ? 'not-allowed' : 'pointer', 
          width: '100%', 
          marginBottom: '20px',
          borderRadius: '4px'
        }}
      >
        {isScanning ? 'Scanning Code...' : 'Run Security Scan'}
      </button>

      {results && (
        <div style={{ 
          padding: '12px', 
          background: '#1a1a1a', 
          borderRadius: '4px', 
          borderLeft: status === 'safe' ? '4px solid #4ade80' : '4px solid #f87171',
          lineHeight: '1.5'
        }}>
          {results.map((issue, idx) => (
             <div key={idx} style={{ marginBottom: idx === results.length - 1 ? '0' : '8px' }}>
                {issue}
             </div>
          ))}
        </div>
      )}
    </div>
  );
}