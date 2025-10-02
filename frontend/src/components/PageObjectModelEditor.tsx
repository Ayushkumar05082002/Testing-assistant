import { useState } from "react";
import Editor from "@monaco-editor/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { 
  Code2, 
  Download, 
  RefreshCw,
  FolderTree,
  Sparkles,
  AlertCircle
} from "lucide-react";
import { FileExplorer } from "./FileExplorer";
import { FileEditor } from "./FileEditor";
import { projectStructure } from "./ProjectStructureData";
import { apiClient, apiUtils } from "@/services/api";
import { useToast } from "@/hooks/use-toast";

interface FileNode {
  name: string;
  type: 'file' | 'folder';
  extension?: string;
  children?: FileNode[];
  content?: string;
}

export const PageObjectModelEditor = () => {
  const [selectedFile, setSelectedFile] = useState<FileNode | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [requirements, setRequirements] = useState("");
  const [projectName, setProjectName] = useState("test-automation-project");
  const [generatedContent, setGeneratedContent] = useState("");
  const [showRequirementsForm, setShowRequirementsForm] = useState(false);
  const { toast } = useToast();

  // export const PageObjectModelEditor = ({ 
  //   testCases = [], 
  //   selectedTestCases = [] 
  // }: PageObjectModelEditorProps = {}) => {
  //   const [selectedFile, setSelectedFile] = useState<FileNode | null>(null);
  //   const [isGenerating, setIsGenerating] = useState(false);
  //   const { toast } = useToast();

  // Find a file by name in the project structure
  const findFileByName = (files: FileNode[], name: string): FileNode | null => {
    for (const file of files) {
      if (file.name === name) return file;
      if (file.children) {
        const found = findFileByName(file.children, name);
        if (found) return found;
      }
    }
    return null;
  };

  // Set default selected file on mount
  useState(() => {
    const defaultFile = findFileByName(projectStructure, 'LoginPage.js');
    if (defaultFile) setSelectedFile(defaultFile);
  });

  const handleFileSelect = (file: FileNode) => {
    if (file.type === 'file') {
      setSelectedFile(file);
    }
  };

  const handleGenerate = async () => {
    if (!requirements.trim()) {
      setShowRequirementsForm(true);
      return;
    }
    
    setIsGenerating(true);
    
    try {
      // Call the POM Agent through the API
      const response = await apiClient.generatePOMFramework({
        requirements: requirements,
        projectName: projectName
      });
      
      setGeneratedContent(response.files.framework_content);
      setShowRequirementsForm(false);
      
      toast({
        title: "POM Framework Generated",
        description: "Complete Page Object Model framework has been generated successfully.",
      });
      
    } catch (error) {
      console.error('POM generation error:', error);
      
      toast({
        title: "Generation Failed",
        description: apiUtils.handleApiError(error),
        variant: "destructive"
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadAll = () => {
    // Create a zip or download individual files
    // For now, just download the current file
    if (selectedFile && selectedFile.content) {
      const blob = new Blob([selectedFile.content], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = selectedFile.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  const getFileLanguage = (fileName: string): string => {
    const extension = fileName.split('.').pop()?.toLowerCase();
    switch (extension) {
      case 'js': return 'javascript';
      case 'json': return 'json';
      case 'md': return 'markdown';
      case 'bat': return 'bat';
      default: return 'plaintext';
    }
  };

  return (
<div className="h-full flex flex-col gap-4">
      {/* Header */}
      <Card className="shadow-card bg-gradient-card border border-border">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-gradient-primary animate-glow-pulse">
                <Code2 className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <CardTitle className="text-xl text-foreground">Page Object Model Generator</CardTitle>
                <p className="text-muted-foreground mt-1">
                  Complete test automation project structure with Playwright
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="bg-success/20 text-success border-success/30 px-3 py-1">
                <FolderTree className="h-3 w-3 mr-1" />
                Professional Structure
              </Badge>
              <Badge variant="outline" className="bg-accent/20 text-accent border-accent/30 px-3 py-1">
                <Sparkles className="h-3 w-3 mr-1" />
                AI Generated
              </Badge>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Controls */}
      <Card className="shadow-card bg-gradient-card border border-border">
        <CardContent className="p-4">
          <div className="space-y-4">
            {/* Requirements Form */}
            {showRequirementsForm && (
              <div className="p-4 border border-border rounded-lg bg-muted/50">
                <h3 className="text-lg font-semibold mb-3">Generate POM Framework</h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium mb-1 block">Project Name</label>
                    <Input
                      value={projectName}
                      onChange={(e) => setProjectName(e.target.value)}
                      placeholder="Enter project name"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Requirements</label>
                    <Textarea
                      value={requirements}
                      onChange={(e) => setRequirements(e.target.value)}
                      placeholder="Describe your testing requirements, website features, or specific pages to test..."
                      rows={4}
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button
                      onClick={handleGenerate}
                      disabled={isGenerating || !requirements.trim()}
                      className="bg-gradient-primary hover:shadow-glow transition-all duration-300"
                    >
                      {isGenerating ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Generating...
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-4 w-4 mr-2" />
                          Generate Framework
                        </>
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setShowRequirementsForm(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              </div>
            )}
            
            {/* Action Buttons */}
            <div className="flex items-center gap-3 flex-wrap">
              <Button
                onClick={() => setShowRequirementsForm(true)}
                disabled={isGenerating}
                className="bg-gradient-primary hover:shadow-glow transition-all duration-300 px-6"
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${isGenerating ? 'animate-spin' : ''}`} />
                {isGenerating ? 'Generating Framework...' : 'Generate New Framework'}
              </Button>
              
              <Button
                variant="outline"
                onClick={handleDownloadAll}
                className="border-accent/30 hover:bg-accent/10"
              >
                <Download className="h-4 w-4 mr-2" />
                Download Project
              </Button>

              <div className="ml-auto">
                <Badge variant="secondary" className="px-3 py-1.5 text-sm">
                  {selectedFile ? selectedFile.name : 'Select a file to edit'}
                </Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Content Area */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-4 min-h-0">
        {/* File Explorer */}
        <div className="lg:col-span-1">
          <FileExplorer
            files={projectStructure}
            onFileSelect={handleFileSelect}
            selectedFile={selectedFile?.name}
          />
        </div>

        {/* File Editor */}
        <div className="lg:col-span-2 min-h-0">
          {selectedFile && selectedFile.content ? (
            <FileEditor
              fileName={selectedFile.name}
              content={selectedFile.content}
              language={getFileLanguage(selectedFile.name)}
              readOnly={true}
            />
          ) : (
            <Card className="h-full flex items-center justify-center bg-gradient-card border border-border">
              <div className="text-center p-8">
                <FolderTree className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  Select a File to View
                </h3>
                <p className="text-muted-foreground">
                  Choose any file from the project structure to view its contents
                </p>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};