import { useState } from 'react';
import { X, Circle } from 'lucide-react';
import Sidebar from './components/sidebar';
import CodeEditor from './components/editor';
import FileExplorer from './components/filexplorer';
import SecurityScanner from './components/SecurityScanner';
import SearchPanel from './components/SearchPanel';
import SettingsPanel from './components/SettingsPanel';

const getLanguageFromFilename = (filename: string) => {
  if (filename.endsWith('.js') || filename.endsWith('.jsx')) return 'javascript';
  if (filename.endsWith('.ts') || filename.endsWith('.tsx')) return 'typescript';
  if (filename.endsWith('.css')) return 'css';
  if (filename.endsWith('.html')) return 'html';
  if (filename.endsWith('.json')) return 'json';
  if (filename.endsWith('.py')) return 'python';
  return 'plaintext';
};

interface FileTab {
  name: string;
  content: string;
  originalContent: string;
  language: string;
}

export default function App() {
  const [activeMenu, setActiveMenu] = useState('files');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [files, setFiles] = useState<File[]>([]);
  const [tabs, setTabs] = useState<FileTab[]>([]);
  const [activeIndex, setActiveIndex] = useState<number>(-1);

  // --- THEME COLOR DICTIONARY ---
  const isDark = theme === 'dark';
  const uiColors = {
    bg: isDark ? '#1e1e1e' : '#ffffff',
    panelBg: isDark ? '#252526' : '#f3f3f3',
    border: isDark ? '#333333' : '#e5e5e5',
    text: isDark ? '#cccccc' : '#333333',
    tabBarBg: isDark ? '#2d2d2d' : '#ececec',
    tabActiveBg: isDark ? '#1e1e1e' : '#ffffff',
    mutedText: isDark ? '#858585' : '#888888'
  };

  const handleFileSelect = (file: File) => {
    const existingIndex = tabs.findIndex(tab => tab.name === file.name);
    if (existingIndex >= 0) {
      setActiveIndex(existingIndex);
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      const newTab = { 
        name: file.name, 
        content, 
        originalContent: content,
        language: getLanguageFromFilename(file.name) 
      };
      setTabs(prev => {
        const nextTabs = [...prev, newTab];
        setActiveIndex(nextTabs.length - 1);
        return nextTabs;
      });
    };
    reader.readAsText(file);
  };

  const closeTab = (e: React.MouseEvent, indexToClose: number) => {
    e.stopPropagation();
    const newTabs = tabs.filter((_, i) => i !== indexToClose);
    setTabs(newTabs);
    if (activeIndex === indexToClose) {
      setActiveIndex(newTabs.length > 0 ? newTabs.length - 1 : -1);
    } else if (activeIndex > indexToClose) {
      setActiveIndex(activeIndex - 1);
    }
  };

  const handleEditorChange = (val: string | undefined) => {
    if (activeIndex >= 0 && val !== undefined) {
      const newTabs = [...tabs];
      newTabs[activeIndex].content = val;
      setTabs(newTabs);
    }
  };

  // --- NEW: THE SAVE FUNCTION ---
  const handleSaveFile = async (currentCode: string) => {
    if (activeIndex < 0) return;
    
    const activeFile = tabs[activeIndex];
    
    try {
      const response = await fetch('http://localhost:3000/api/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filepath: activeFile.name, // Sending the relative path
          content: currentCode
        })
      });

      const data = await response.json();
      
      if (data.success) {
        // Update the 'originalContent' so the dirty state (the little circle) disappears!
        setTabs(prev => {
          const newTabs = [...prev];
          newTabs[activeIndex].originalContent = currentCode;
          return newTabs;
        });
        console.log("Saved to workspace:", data.path);
      }
    } catch (error) {
      console.error("Save failed:", error);
      alert("Failed to save. Is the Vanguard server running?");
    }
  };

  const activeTab = activeIndex >= 0 ? tabs[activeIndex] : null;
  const isPanelOpen = ['files', 'search', 'shield', 'settings'].includes(activeMenu);

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100vw', backgroundColor: uiColors.bg, overflow: 'hidden', color: uiColors.text }}>
      
      <Sidebar onMenuClick={setActiveMenu} activeMenu={activeMenu} />
      
      {/* Dynamic Collapsible Panel */}
      <div style={{ 
        width: isPanelOpen ? '280px' : '0px', 
        backgroundColor: uiColors.panelBg, 
        borderRight: isPanelOpen ? `1px solid ${uiColors.border}` : 'none', 
        display: 'flex', 
        flexDirection: 'column', 
        transition: 'width 0.2s', 
        overflow: 'hidden' 
      }}>
        {activeMenu === 'files' && (
          <>
            <h3 style={{ padding: '15px 10px', color: uiColors.text, fontSize: '12px', textTransform: 'uppercase' }}>Explorer</h3>
            <FileExplorer files={files} onFilesLoaded={setFiles} onFileSelect={handleFileSelect} theme={theme} />
          </>
        )}
        
        {activeMenu === 'search' && (
          <>
            <h3 style={{ padding: '15px 10px', color: uiColors.text, fontSize: '12px', textTransform: 'uppercase' }}>Search</h3>
            <SearchPanel files={files} onFileSelect={handleFileSelect} theme={theme} />
          </>
        )}

        {activeMenu === 'shield' && (
          <>
            <h3 style={{ padding: '15px 10px', color: '#4fc1ff', fontSize: '12px', textTransform: 'uppercase' }}>Vanguard Security</h3>
            <SecurityScanner currentCode={activeTab ? activeTab.content : ''} />
          </>
        )}

        {activeMenu === 'settings' && (
          <>
            <h3 style={{ padding: '15px 10px', color: uiColors.text, fontSize: '12px', textTransform: 'uppercase' }}>Settings</h3>
            <SettingsPanel theme={theme} setTheme={setTheme} />
          </>
        )}
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
        
        {/* The Tab Bar */}
        {tabs.length > 0 && (
          <div style={{ display: 'flex', backgroundColor: uiColors.tabBarBg, borderBottom: `1px solid ${uiColors.border}`, overflowX: 'auto' }}>
            {tabs.map((tab, i) => {
              const isDirty = tab.content !== tab.originalContent;
              return (
                <div 
                  key={tab.name}
                  onClick={() => setActiveIndex(i)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '8px 15px',
                    backgroundColor: i === activeIndex ? uiColors.tabActiveBg : uiColors.tabBarBg,
                    color: i === activeIndex ? '#4fc1ff' : uiColors.mutedText,
                    borderRight: `1px solid ${uiColors.border}`,
                    borderTop: i === activeIndex ? '2px solid #4fc1ff' : '2px solid transparent',
                    cursor: 'pointer',
                    fontSize: '13px',
                    userSelect: 'none',
                    minWidth: '120px',
                    justifyContent: 'space-between'
                  }}
                >
                  <span style={{ marginRight: '10px' }}>{tab.name}</span>
                  {isDirty ? (
                    <Circle size={10} fill={uiColors.mutedText} color={uiColors.mutedText} onClick={(e) => closeTab(e, i)} style={{ cursor: 'pointer' }} />
                  ) : (
                    <X size={14} onClick={(e) => closeTab(e, i)} style={{ opacity: 0.7, cursor: 'pointer' }} />
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Editor Area */}
        <div style={{ flex: 1, backgroundColor: uiColors.bg }}>
          {activeTab ? (
            <CodeEditor 
              code={activeTab.content} 
              language={activeTab.language} 
              theme={theme}
              onChange={handleEditorChange} 
              onSave={handleSaveFile} // THE SAVE PROP IS CONNECTED HERE
            />
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: uiColors.mutedText, fontSize: '24px' }}>
              Vanguard IDE
            </div>
          )}
        </div>

      </div>
    </div>
  );
}