import { useState, useMemo } from 'react';
import { ChevronRight, ChevronDown, Folder, FolderOpen, FileCode } from 'lucide-react';

interface TreeNode {
  name: string;
  path: string;
  isDirectory: boolean;
  children: TreeNode[];
  file?: File;
}

// 1. Recursive Node Component
const TreeNodeView = ({ node, depth, onFileSelect, theme }: { node: TreeNode; depth: number; onFileSelect: (f: File) => void; theme: 'dark' | 'light' }) => {
  const [isOpen, setIsOpen] = useState(depth === 0); 

  const handleToggle = () => setIsOpen(!isOpen);
  
  const handleClick = () => {
    if (node.isDirectory) {
      handleToggle();
    } else if (node.file) {
      onFileSelect(node.file);
    }
  };

  // DYNAMIC COLORS BASED ON THEME
  const textColor = theme === 'dark' ? '#cccccc' : '#333333';
  const hoverBg = theme === 'dark' ? '#2a2d2e' : '#e0e0e0';

  return (
    <div>
      <div 
        onClick={handleClick}
        style={{ 
          display: 'flex', 
          alignItems: 'center', 
          padding: '4px 0', 
          paddingLeft: `${depth * 12}px`, 
          cursor: 'pointer',
          fontSize: '13px',
          color: textColor, // Use dynamic text color
          userSelect: 'none'
        }}
        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = hoverBg} // Dynamic hover
        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
      >
        <div style={{ width: '16px', display: 'flex', alignItems: 'center' }}>
          {node.isDirectory && (isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />)}
        </div>
        
        <div style={{ marginRight: '6px', display: 'flex', alignItems: 'center', color: node.isDirectory ? '#dcb67a' : '#519aba' }}>
          {node.isDirectory ? (isOpen ? <FolderOpen size={14} /> : <Folder size={14} />) : <FileCode size={14} />}
        </div>
        
        <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {node.name}
        </span>
      </div>

      {node.isDirectory && isOpen && (
        <div>
          {node.children.map((childNode, i) => (
            <TreeNodeView 
              key={`${childNode.path}-${i}`} 
              node={childNode} 
              depth={depth + 1} 
              onFileSelect={onFileSelect} 
              theme={theme} // Pass theme down to children
            />
          ))}
        </div>
      )}
    </div>
  );
};

// 2. Main FileTree Component
interface FileTreeProps {
  files: File[];
  onFileSelect: (file: File) => void;
  theme: 'dark' | 'light'; // Add theme prop
}

export default function FileTree({ files, onFileSelect, theme }: FileTreeProps) {
  const fileTree = useMemo(() => {
    const root: TreeNode[] = [];
    files.forEach((file) => {
      const pathParts = file.webkitRelativePath.split('/');
      let currentLevel = root;
      pathParts.forEach((part, index) => {
        const isLast = index === pathParts.length - 1;
        let existingNode = currentLevel.find(n => n.name === part);
        if (!existingNode) {
          existingNode = {
            name: part,
            path: pathParts.slice(0, index + 1).join('/'),
            isDirectory: !isLast,
            children: [],
            file: isLast ? file : undefined,
          };
          if (!isLast) {
            currentLevel.unshift(existingNode);
          } else {
            currentLevel.push(existingNode);
          }
        }
        if (!isLast) {
          currentLevel = existingNode.children;
        }
      });
    });
    return root;
  }, [files]);

  if (files.length === 0) {
    return <div style={{ padding: '10px', fontSize: '12px', color: '#858585' }}>No folder opened.</div>;
  }

  return (
    <div style={{ padding: '5px 0', overflowX: 'auto' }}>
      {fileTree.map((node, i) => (
        <TreeNodeView key={`${node.path}-${i}`} node={node} depth={0} onFileSelect={onFileSelect} theme={theme} />
      ))}
    </div>
  );
}