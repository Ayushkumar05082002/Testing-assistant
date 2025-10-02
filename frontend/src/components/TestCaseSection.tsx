import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { TestCaseCard } from "./TestCaseCard";
import { 
  PlayCircle, 
  StopCircle, 
  RotateCcw,
  Filter,
  Search,
  TestTube,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { apiClient, apiUtils } from "@/services/api";
import { useToast } from "@/hooks/use-toast";

interface TestCase {
  id: string;
  title: string;
  description: string;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  status: 'Draft' | 'Ready' | 'Running' | 'Passed' | 'Failed';
  steps: string[];
  expectedResult: string;
  createdAt?: Date;
  executionTime?: number;
}

interface TestCaseSectionProps {
  testCases: TestCase[];
  onExecuteSelected: (testCaseIds: string[]) => void;
  onExecuteAll: () => void;
  onDeleteTestCase: (testCaseId: string) => void;
}

export const TestCaseSection = ({ 
  testCases, 
  onExecuteSelected, 
  onExecuteAll,
  onDeleteTestCase 
}: TestCaseSectionProps) => {
  const [selectedTestCases, setSelectedTestCases] = useState<string[]>([]);
  const [searchFilter, setSearchFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [isExecuting, setIsExecuting] = useState(false);
  const [executionResults, setExecutionResults] = useState<string>("");
  const { toast } = useToast();

  const handleToggleSelect = (testCaseId: string) => {
    setSelectedTestCases(prev => 
      prev.includes(testCaseId)
        ? prev.filter(id => id !== testCaseId)
        : [...prev, testCaseId]
    );
  };

  const handleSelectAll = () => {
    const filteredIds = filteredTestCases.map(tc => tc.id);
    setSelectedTestCases(
      selectedTestCases.length === filteredIds.length ? [] : filteredIds
    );
  };

  const handleExecuteSelected = async () => {
    if (selectedTestCases.length === 0) return;
    
    setIsExecuting(true);
    
    try {
      // Get test cases to execute
      const testCasesToExecute = testCases.filter(tc => selectedTestCases.includes(tc.id));
      
      // Call the Test Executor Agent through the API
      const response = await apiClient.executeTestCases({
        testCaseIds: selectedTestCases,
        testCases: testCasesToExecute
      });
      
      // Format and display results
      const formattedResults = apiUtils.formatExecutionResults(response);
      setExecutionResults(formattedResults);
      
      // Update test case statuses (simulate execution results)
      onExecuteSelected(selectedTestCases);
      setSelectedTestCases([]);
      
      toast({
        title: "Test Execution Complete",
        description: `Executed ${selectedTestCases.length} test case(s) successfully.`,
      });
      
    } catch (error) {
      console.error('Test execution error:', error);
      
      toast({
        title: "Execution Failed",
        description: apiUtils.handleApiError(error),
        variant: "destructive"
      });
    } finally {
      setIsExecuting(false);
    }
  };

  const handleExecuteSingle = async (testCaseId: string) => {
    setSelectedTestCases([testCaseId]);
    await handleExecuteSelected();
  };

  const handleEditTestCase = (testCaseId: string) => {
    console.log('Edit test case:', testCaseId);
  };

  const handleDeleteTestCase = (testCaseId: string) => {
    // Remove from selected if it was selected
    setSelectedTestCases(prev => prev.filter(id => id !== testCaseId));
    
    // Call the parent's delete handler
    onDeleteTestCase(testCaseId);
    
    toast({
      title: "Test Case Deleted",
      description: "The test case has been successfully removed.",
    });
  };

  const filteredTestCases = testCases.filter(testCase => {
    const matchesSearch = testCase.title.toLowerCase().includes(searchFilter.toLowerCase()) ||
                         testCase.description.toLowerCase().includes(searchFilter.toLowerCase());
    const matchesStatus = statusFilter === 'all' || testCase.status.toLowerCase() === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const statusCounts = {
    total: testCases.length,
    draft: testCases.filter(tc => tc.status === 'Draft').length,
    ready: testCases.filter(tc => tc.status === 'Ready').length,
    running: testCases.filter(tc => tc.status === 'Running').length,
    passed: testCases.filter(tc => tc.status === 'Passed').length,
    failed: testCases.filter(tc => tc.status === 'Failed').length,
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <Card className="mb-4">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-gradient-primary">
                <TestTube className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <CardTitle className="text-lg text-foreground">Test Cases</CardTitle>
                <p className="text-sm text-muted-foreground">
                  {filteredTestCases.length} of {testCases.length} test cases
                </p>
              </div>
            </div>
            
            {/* Status badges */}
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="outline" className="bg-muted text-muted-foreground">
                <Clock className="h-3 w-3 mr-1" />
                {statusCounts.draft} Draft
              </Badge>
              <Badge variant="outline" className="bg-primary/20 text-primary border-primary/30">
                <TestTube className="h-3 w-3 mr-1" />
                {statusCounts.ready} Ready
              </Badge>
              <Badge variant="outline" className="bg-success/20 text-success border-success/30">
                <CheckCircle className="h-3 w-3 mr-1" />
                {statusCounts.passed} Passed
              </Badge>
              <Badge variant="outline" className="bg-destructive/20 text-destructive border-destructive/30">
                <XCircle className="h-3 w-3 mr-1" />
                {statusCounts.failed} Failed
              </Badge>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Controls */}
      <Card className="mb-4">
        <CardContent className="p-4">
          <div className="space-y-4">
            {/* Search and filters */}
            <div className="flex items-center gap-2 flex-wrap">
              <div className="flex-1 min-w-[200px]">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search test cases..."
                    value={searchFilter}
                    onChange={(e) => setSearchFilter(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 bg-input border border-border rounded-md text-sm text-foreground"
              >
                <option value="all">All Status</option>
                <option value="draft">Draft</option>
                <option value="ready">Ready</option>
                <option value="running">Running</option>
                <option value="passed">Passed</option>
                <option value="failed">Failed</option>
              </select>
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-2 flex-wrap">
              <Checkbox
                checked={selectedTestCases.length === filteredTestCases.length && filteredTestCases.length > 0}
                onCheckedChange={handleSelectAll}
                className="mr-2"
              />
              <span className="text-sm text-muted-foreground mr-4">
                {selectedTestCases.length} selected
              </span>
              
              <Button
                onClick={handleExecuteSelected}
                disabled={selectedTestCases.length === 0 || isExecuting}
                className="bg-gradient-primary hover:shadow-glow transition-all duration-300"
              >
                {isExecuting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Executing...
                  </>
                ) : (
                  <>
                    <PlayCircle className="h-4 w-4 mr-2" />
                    Execute Selected ({selectedTestCases.length})
                  </>
                )}
              </Button>
              
              <Button
                variant="outline"
                onClick={onExecuteAll}
                disabled={filteredTestCases.length === 0}
              >
                <PlayCircle className="h-4 w-4 mr-2" />
                Execute All ({filteredTestCases.length})
              </Button>

              <Button
                variant="outline"
                onClick={() => setSelectedTestCases([])}
                disabled={selectedTestCases.length === 0}
              >
                <RotateCcw className="h-4 w-4 mr-2" />
                Clear Selection
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Test Cases List */}
      <Card className="flex-1 min-h-0">
        <CardContent className="p-4 h-full">
          <ScrollArea className="h-full">
            {filteredTestCases.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-40 text-center">
                <TestTube className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">
                  {testCases.length === 0 
                    ? "No test cases yet. Generate some using the AI Chat Panel!"
                    : "No test cases match your current filters."
                  }
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredTestCases.map((testCase) => (
                  <TestCaseCard
                    key={testCase.id}
                    testCase={testCase}
                    isSelected={selectedTestCases.includes(testCase.id)}
                    onToggleSelect={handleToggleSelect}
                    onExecute={handleExecuteSingle}
                    onEdit={handleEditTestCase}
                    onDelete={handleDeleteTestCase}
                  />
                ))}
              </div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
};