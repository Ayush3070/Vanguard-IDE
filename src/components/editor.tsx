import Editor from "@monaco-editor/react";
import { useRef } from "react";

interface CodeEditorProps {
  code: string;
  language: string;
  theme: 'dark' | 'light';
  onChange: (value: string | undefined) => void;
  onSave?: (value: string) => void;
}

export default function CodeEditor({ code, language, theme, onChange, onSave }: CodeEditorProps) {
  const editorRef = useRef<any>(null);

  // We get both the 'editor' and 'monaco' instances directly when it loads
  const handleEditorDidMount = (editor: any, monaco: any) => {
    editorRef.current = editor;

    // Bind the Cmd+S / Ctrl+S shortcut once on mount
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => {
      if (onSave) {
        // Grab the absolute latest text from the editor and save it
        onSave(editor.getValue());
      }
    });
  };

  return (
    <Editor
      height="100%" // <-- This is the fix! It ensures the Tab Bar isn't pushed off-screen.
      theme={theme === 'dark' ? 'vs-dark' : 'light'}
      language={language}
      value={code}
      onChange={onChange}
      onMount={handleEditorDidMount} 
      options={{
        fontSize: 14,
        minimap: { enabled: true },
        automaticLayout: true,
        wordWrap: 'on',
        padding: { top: 16 }
      }}
    />
  );
}