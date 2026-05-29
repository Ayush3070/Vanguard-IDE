import { useState } from 'react';

interface SearchPanelProps {
  files: File[];
  onFileSelect: (file: File) => void;
  theme: 'dark' | 'light'; // NEW
}

export default function SearchPanel({ files, onFileSelect, theme }: SearchPanelProps) {
  const [query, setQuery] = useState('');
  const results = files.filter(f => f.name.toLowerCase().includes(query.toLowerCase()));

  // Dynamic colors
  const textColor = theme === 'dark' ? '#cccccc' : '#333333';
  const inputBg = theme === 'dark' ? '#3c3c3c' : '#ffffff';
  const inputBorder = theme === 'dark' ? '1px solid #555' : '1px solid #ccc';

  return (
    <div style={{ padding: '10px', color: textColor, display: 'flex', flexDirection: 'column', height: '100%' }}>
      <input 
        type="text" 
        placeholder="Search files by name..." 
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        style={{ 
          width: '100%', padding: '8px', marginBottom: '15px', boxSizing: 'border-box', borderRadius: '4px',
          background: inputBg, color: textColor, border: inputBorder // Dynamic styling
        }}
      />
      <div style={{ flex: 1, overflowY: 'auto' }}>
        {query && results.length === 0 && <div style={{ fontSize: '13px', color: '#888' }}>No matching files found.</div>}
        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          {query && results.map((file, index) => (
            <li 
              key={index} 
              onClick={() => onFileSelect(file)}
              style={{ padding: '6px 4px', fontSize: '13px', cursor: 'pointer', borderBottom: `1px solid ${theme === 'dark' ? '#333' : '#e5e5e5'}` }}
            >
              🔍 {file.name}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}