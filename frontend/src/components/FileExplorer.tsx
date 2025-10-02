import { useState } from "react";
import { 
  Folder, 
  FolderOpen, 
  File, 
  FileText, 
  Settings, 
  Play,
  GitBranch,
  Package
} from "lucide-react";
import { cn } from "@/lib/utils";

interface FileNode {
  name: string;
  type: 'file' | 'folder';
  extension?: string;
  children?: FileNode[];
  content?: string;
}

interface FileExplorerProps {
  files: FileNode[];
  onFileSelect: (file: FileNode) => void;
  selectedFile?: string;
}

const getFileIcon = (name: string, extension?: string) => {
  if (extension === '.js' || extension === '.ts') return FileText;
  if (name === 'package.json') return Package;
  if (name === 'playwright.config.js') return Settings;
  if (name.includes('test')) return Play;
  if (name === '.gitignore') return GitBranch;
  return File;
};

const FileTreeItem = ({ 
  node, 
  level = 0, 
  onSelect, 
  selectedFile 
}: { 
  node: FileNode; 
  level?: number; 
  onSelect: (file: FileNode) => void;
  selectedFile?: string;
}) => {
  const [isExpanded, setIsExpanded] = useState(level < 2);
  const Icon = node.type === 'folder' 
    ? (isExpanded ? FolderOpen : Folder)
    : getFileIcon(node.name, node.extension);

  const isSelected = selectedFile === node.name;

  return (
    <div>
      <div
        className={cn(
          "flex items-center gap-2 px-2 py-1.5 rounded-md cursor-pointer transition-colors hover:bg-muted/50",
          isSelected && "bg-primary/20 text-primary border border-primary/30",
          node.type === 'folder' && "text-muted-foreground"
        )}
        style={{ paddingLeft: `${level * 12 + 8}px` }}
        onClick={() => {
          if (node.type === 'folder') {
            setIsExpanded(!isExpanded);
          } else {
            onSelect(node);
          }
        }}
      >
        <Icon className="h-4 w-4 flex-shrink-0" />
        <span className="text-sm font-medium truncate">{node.name}</span>
      </div>
      
      {node.type === 'folder' && isExpanded && node.children && (
        <div>
          {node.children.map((child, index) => (
            <FileTreeItem
              key={`${child.name}-${index}`}
              node={child}
              level={level + 1}
              onSelect={onSelect}
              selectedFile={selectedFile}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export const FileExplorer = ({ files, onFileSelect, selectedFile }: FileExplorerProps) => {
  return (
    <div className="h-full bg-card border border-border rounded-lg">
      <div className="p-3 border-b border-border bg-gradient-card">
        <h3 className="font-semibold text-sm text-foreground">Project Structure</h3>
      </div>
      <div className="p-2 space-y-1 max-h-full overflow-y-auto">
        {files.map((file, index) => (
          <FileTreeItem
            key={`${file.name}-${index}`}
            node={file}
            onSelect={onFileSelect}
            selectedFile={selectedFile}
          />
        ))}
      </div>
    </div>
  );
};