import { useState } from "react";
import Editor from "@monaco-editor/react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { 
  Copy, 
  Download, 
  FileText,
  Save,
  RotateCcw
} from "lucide-react";

interface FileEditorProps {
  fileName: string;
  content: string;
  language: string;
  onContentChange?: (content: string) => void;
  readOnly?: boolean;
}

export const FileEditor = ({ 
  fileName, 
  content, 
  language, 
  onContentChange,
  readOnly = false 
}: FileEditorProps) => {
  const [currentContent, setCurrentContent] = useState(content);
  const [isModified, setIsModified] = useState(false);

  const handleEditorChange = (value: string | undefined) => {
    const newContent = value || "";
    setCurrentContent(newContent);
    setIsModified(newContent !== content);
    onContentChange?.(newContent);
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(currentContent);
  };

  const handleDownload = () => {
    const blob = new Blob([currentContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    setCurrentContent(content);
    setIsModified(false);
  };

  const getLanguageDisplayName = (lang: string) => {
    const langMap: Record<string, string> = {
      'javascript': 'JavaScript',
      'json': 'JSON',
      'markdown': 'Markdown',
      'plaintext': 'Text',
      'bat': 'Batch'
    };
    return langMap[lang] || lang;
  };

  return (
    <div className="h-full flex flex-col">
      <Card className="mb-4">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-gradient-primary">
                <FileText className="h-4 w-4 text-primary-foreground" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">{fileName}</h3>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="outline" className="text-xs">
                    {getLanguageDisplayName(language)}
                  </Badge>
                  {isModified && (
                    <Badge variant="outline" className="text-xs bg-warning/20 text-warning border-warning/30">
                      Modified
                    </Badge>
                  )}
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              {isModified && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleReset}
                >
                  <RotateCcw className="h-4 w-4 mr-1" />
                  Reset
                </Button>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopy}
              >
                <Copy className="h-4 w-4 mr-1" />
                Copy
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleDownload}
              >
                <Download className="h-4 w-4 mr-1" />
                Download
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      <Card className="flex-1 min-h-0">
        <CardContent className="p-0 h-full">
          <Editor
            height="100%"
            language={language}
            value={currentContent}
            onChange={handleEditorChange}
            theme="vs-dark"
            options={{
              readOnly,
              minimap: { enabled: true },
              fontSize: 13,
              lineNumbers: 'on',
              scrollBeyondLastLine: false,
              automaticLayout: true,
              tabSize: 2,
              wordWrap: 'on',
              folding: true,
              lineDecorationsWidth: 15,
              lineNumbersMinChars: 3,
              glyphMargin: false,
              scrollbar: {
                verticalScrollbarSize: 8,
                horizontalScrollbarSize: 8
              },
              bracketPairColorization: {
                enabled: true
              },
              guides: {
                indentation: true,
                bracketPairs: true
              }
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
};