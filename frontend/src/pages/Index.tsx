import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AIChatPanel } from "@/components/AIChatPanel";
import { TestCaseSection } from "@/components/TestCaseSection";
import { PageObjectModelEditor } from "@/components/PageObjectModelEditor";
import { MessageSquare, TestTube, Code2, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { TestCaseStorageService } from "@/services/testCaseStorage";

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

const Index = () => {
  const [testCases, setTestCases] = useState<TestCase[]>([]);
  const { toast } = useToast();

  // Load test cases from storage on component mount
  useEffect(() => {
    try {
      const loadedTestCases = TestCaseStorageService.loadTestCases();
      setTestCases(loadedTestCases);
      console.log(`Loaded ${loadedTestCases.length} test cases from storage`);
    } catch (error) {
      console.error('Failed to load test cases:', error);
      toast({
        title: "Storage Error",
        description: "Failed to load test cases from storage. Using defaults.",
        variant: "destructive"
      });
    }
  }, [toast]);

  const handleTestCaseGenerated = (newTestCase: TestCase) => {
    try {
      const updatedTestCases = TestCaseStorageService.addTestCase(newTestCase);
      setTestCases(updatedTestCases);
      
      toast({
        title: "Test Case Generated",
        description: `"${newTestCase.title}" has been added to your test suite and saved.`,
      });
    } catch (error) {
      console.error('Failed to save test case:', error);
      
      // Still add to local state even if storage fails
      setTestCases(prev => [...prev, newTestCase]);
      
      toast({
        title: "Test Case Generated",
        description: `"${newTestCase.title}" has been added to your test suite. Warning: Failed to save to storage.`,
        variant: "destructive"
      });
    }
  };

  const handleExecuteSelected = (testCaseIds: string[]) => {
    try {
      // Update status to Running and save to storage
      const runningTestCases = testCases.map(tc => 
        testCaseIds.includes(tc.id) 
          ? { ...tc, status: 'Running' as const }
          : tc
      );
      
      setTestCases(runningTestCases);
      TestCaseStorageService.saveTestCases(runningTestCases);

      toast({
        title: "Executing Test Cases",
        description: `Running ${testCaseIds.length} selected test case(s)...`,
      });

      // Simulate test execution
      setTimeout(() => {
        try {
          const completedTestCases = runningTestCases.map(tc => 
            testCaseIds.includes(tc.id) 
              ? { 
                  ...tc, 
                  status: Math.random() > 0.3 ? 'Passed' as const : 'Failed' as const,
                  executionTime: Math.floor(Math.random() * 3000) + 500
                }
              : tc
          );
          
          setTestCases(completedTestCases);
          TestCaseStorageService.saveTestCases(completedTestCases);
          
          toast({
            title: "Test Execution Complete",
            description: `Executed ${testCaseIds.length} test case(s).`,
          });
        } catch (error) {
          console.error('Failed to save test execution results:', error);
          toast({
            title: "Execution Warning",
            description: "Test execution completed but failed to save results to storage.",
            variant: "destructive"
          });
        }
      }, 3000);
    } catch (error) {
      console.error('Failed to start test execution:', error);
      toast({
        title: "Execution Error",
        description: "Failed to start test execution.",
        variant: "destructive"
      });
    }
  };

  const handleExecuteAll = () => {
    const allIds = testCases.map(tc => tc.id);
    handleExecuteSelected(allIds);
  };

  const handleDeleteTestCase = (testCaseId: string) => {
    try {
      const updatedTestCases = TestCaseStorageService.deleteTestCase(testCaseId);
      setTestCases(updatedTestCases);
      
      toast({
        title: "Test Case Deleted",
        description: "The test case has been successfully removed from your test suite.",
      });
    } catch (error) {
      console.error('Failed to delete test case:', error);
      
      toast({
        title: "Deletion Failed",
        description: "Failed to delete the test case. Please try again.",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Professional Header */}
      <header className="border-b border-border bg-gradient-card shadow-card">
        <div className="container mx-auto px-6 py-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-4 rounded-xl bg-gradient-primary animate-glow-pulse shadow-glow">
                <Sparkles className="h-10 w-10 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-4xl font-bold text-foreground mb-2">
                  AI Test Automation Platform
                </h1>
                <p className="text-lg text-muted-foreground">
                  Professional test case generation, management, and Page Object Model creation
                </p>
              </div>
            </div>
            
            <div className="hidden md:flex items-center gap-3">
              <div className="text-right">
                <div className="text-sm text-muted-foreground">Total Test Cases</div>
                <div className="text-2xl font-bold text-foreground">{testCases.length}</div>
              </div>
              <div className="text-right">
                <div className="text-sm text-muted-foreground">Success Rate</div>
                <div className="text-2xl font-bold text-success">94%</div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        <Tabs defaultValue="chat" className="h-[calc(100vh-180px)]">
          <TabsList className="grid w-full grid-cols-3 mb-8 bg-gradient-card border border-border shadow-card p-1 h-14">
            <TabsTrigger 
              value="chat" 
              className="flex items-center gap-3 h-12 rounded-lg transition-all duration-300 data-[state=active]:bg-gradient-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-glow"
            >
              <MessageSquare className="h-5 w-5" />
              <span className="font-semibold">AI Chat Panel</span>
            </TabsTrigger>
            <TabsTrigger 
              value="testcases" 
              className="flex items-center gap-3 h-12 rounded-lg transition-all duration-300 data-[state=active]:bg-gradient-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-glow"
            >
              <TestTube className="h-5 w-5" />
              <span className="font-semibold">Test Cases</span>
              <span className="ml-1 px-2 py-1 text-xs bg-accent/20 text-accent rounded-full">
                {testCases.length}
              </span>
            </TabsTrigger>
            <TabsTrigger 
              value="pageobjects" 
              className="flex items-center gap-3 h-12 rounded-lg transition-all duration-300 data-[state=active]:bg-gradient-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-glow"
            >
              <Code2 className="h-5 w-5" />
              <span className="font-semibold">Page Object Models</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="chat" className="h-full space-y-0">
            <Card className="h-full shadow-card bg-gradient-card border border-border">
              <AIChatPanel onTestCaseGenerated={handleTestCaseGenerated} />
            </Card>
          </TabsContent>

          <TabsContent value="testcases" className="h-full space-y-0">
            <div className="h-full">
              <TestCaseSection
                testCases={testCases}
                onExecuteSelected={handleExecuteSelected}
                onExecuteAll={handleExecuteAll}
                onDeleteTestCase={handleDeleteTestCase}
              />
            </div>
          </TabsContent>

          <TabsContent value="pageobjects" className="h-full space-y-0">
            <div className="h-full">
              <PageObjectModelEditor />
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default Index;