import FileTree from './FileTree';

interface FileExplorerProps {
  files: File[];
  onFilesLoaded: (files: File[]) => void;
  onFileSelect: (file: File) => void;
  theme: 'dark' | 'light'; // NEW
}

export default function FileExplorer({ files, onFilesLoaded, onFileSelect, theme }: FileExplorerProps) {
  const handleOpenFolder = () => {
    const input = document.createElement('input');
    input.type = 'file';
    // @ts-ignore
    input.webkitdirectory = true; 
    
    input.onchange = (e: any) => {
      const selectedFiles = e.target.files;
      if (selectedFiles) {
        onFilesLoaded(Array.from(selectedFiles));
      }
    };
    input.click();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      <div style={{ padding: '10px', paddingBottom: '5px' }}>
        <button 
          onClick={handleOpenFolder}
          style={{ 
            background: theme === 'dark' ? '#3c3c3c' : '#ffffff', // Dynamic button
            color: theme === 'dark' ? 'white' : 'black', 
            border: theme === 'dark' ? '1px solid #555' : '1px solid #ccc', 
            padding: '6px 12px', cursor: 'pointer', width: '100%', borderRadius: '4px' 
          }}
        >
          Open Folder
        </button>
      </div>
      
      <div style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
        <FileTree files={files} onFileSelect={onFileSelect} theme={theme} />
      </div>
    </div>
  );
}