import { Moon, Sun } from 'lucide-react';

interface SettingsPanelProps {
  theme: 'dark' | 'light';
  setTheme: (theme: 'dark' | 'light') => void;
}

export default function SettingsPanel({ theme, setTheme }: SettingsPanelProps) {
  return (
    <div style={{ padding: '15px', color: theme === 'dark' ? '#ccc' : '#333', display: 'flex', flexDirection: 'column', height: '100%' }}>
      
      <div style={{ marginBottom: '25px' }}>
        <h4 style={{ margin: '0 0 10px 0', fontSize: '13px', textTransform: 'uppercase', color: '#858585' }}>
          Appearance
        </h4>
        
        {/* Theme Toggle Buttons */}
        <div style={{ display: 'flex', gap: '10px' }}>
          <button 
            onClick={() => setTheme('light')}
            style={{ 
              flex: 1, 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              gap: '8px',
              padding: '8px', 
              background: theme === 'light' ? '#4fc1ff' : (theme === 'dark' ? '#3c3c3c' : '#e5e5e5'), 
              color: theme === 'light' ? '#fff' : (theme === 'dark' ? '#ccc' : '#333'),
              border: 'none', 
              borderRadius: '4px',
              cursor: 'pointer' 
            }}
          >
            <Sun size={16} /> Light
          </button>
          
          <button 
            onClick={() => setTheme('dark')}
            style={{ 
              flex: 1, 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              gap: '8px',
              padding: '8px', 
              background: theme === 'dark' ? '#4fc1ff' : (theme === 'light' ? '#e5e5e5' : '#3c3c3c'), 
              color: theme === 'dark' ? '#fff' : (theme === 'light' ? '#333' : '#ccc'),
              border: 'none', 
              borderRadius: '4px',
              cursor: 'pointer' 
            }}
          >
            <Moon size={16} /> Dark
          </button>
        </div>
      </div>

      <div style={{ marginTop: 'auto', fontSize: '12px', color: '#858585', textAlign: 'center' }}>
        Vanguard IDE v1.0.0
      </div>
    </div>
  );
}