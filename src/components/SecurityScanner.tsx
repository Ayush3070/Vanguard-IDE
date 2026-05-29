import { useState } from 'react';

interface SecurityScannerProps {
  currentCode: string;
  onApplyFix: (fixedCode: string) => void; // NEW PROP: Tells App.tsx to update the editor
}

export default function SecurityScanner({ currentCode, onApplyFix }: SecurityScannerProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [results, setResults] = useState<string[] | null>(null);
  const [status, setStatus] = useState<'safe' | 'danger' | null>(null);
  const [fixedCode, setFixedCode] = useState<string | null>(null); // NEW STATE: Holds the AI's code

  const handleScan = async () => {
    if (!currentCode || currentCode.trim() === '') return;
    
    setIsScanning(true);
    setResults(null);
    setStatus(null);
    setFixedCode(null);

    try {
      const response = await fetch('http://localhost:3000/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          code: currentCode,
          language: 'javascript' 
        }),
      });

      const data = await response.json();
      
      setResults(data.issues);
      setStatus(data.status);
      
      // Save the fixed code if Gemini provided it!
      if (data.fixedCode) {
        setFixedCode(data.fixedCode);
      }
      
    } catch (error) {
      console.error("Scan failed:", error);
      setResults(['❌ Error: Could not connect to Vanguard AI server.']);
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

          {/* THE NEW APPLY FIX BUTTON */}
          {status === 'danger' && fixedCode && (
            <button
              onClick={() => onApplyFix(fixedCode)}
              style={{
                marginTop: '15px',
                background: '#10b981', // Emerald green
                color: 'white',
                fontWeight: 'bold',
                border: 'none',
                padding: '8px 12px',
                cursor: 'pointer',
                width: '100%',
                borderRadius: '4px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
            >
              ✨ Apply AI Fix
            </button>
          )}
        </div>
      )}
    </div>
  );
}