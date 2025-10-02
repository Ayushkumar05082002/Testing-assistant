import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Bot, User, Sparkles, AlertCircle, RotateCcw, Download } from "lucide-react";
import { apiClient, apiUtils } from "@/services/api";
import { useToast } from "@/hooks/use-toast";
import { ChatPersistenceService, Message } from "@/services/chatPersistence";

// Message interface is now imported from ChatPersistenceService

interface AIChatPanelProps {
  onTestCaseGenerated: (testCase: any) => void;
}

export const AIChatPanel = ({ onTestCaseGenerated }: AIChatPanelProps) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isConnected, setIsConnected] = useState(true);
  const { toast } = useToast();

  // Load messages from persistence on component mount
  useEffect(() => {
    const loadedMessages = ChatPersistenceService.loadMessages();
    setMessages(loadedMessages);
    
    // Cleanup expired sessions on load
    ChatPersistenceService.cleanupExpiredSessions();
  }, []);

  // Save messages to persistence whenever messages change
  useEffect(() => {
    if (messages.length > 0) {
      ChatPersistenceService.saveMessages(messages);
    }
  }, [messages]);

  // Clear chat and start new session
  const handleClearChat = useCallback(() => {
    ChatPersistenceService.startNewSession();
    const defaultMessages = ChatPersistenceService.loadMessages();
    setMessages(defaultMessages);
    
    toast({
      title: "Chat Cleared",
      description: "Started a new chat session.",
    });
  }, [toast]);

  // Export chat session
  const handleExportChat = useCallback(() => {
    try {
      const sessionData = ChatPersistenceService.exportSession();
      const blob = new Blob([sessionData], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `chat-session-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      toast({
        title: "Chat Exported",
        description: "Chat session has been downloaded as JSON file.",
      });
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Failed to export chat session.",
        variant: "destructive"
      });
    }
  }, [toast]);

  const handleSendMessage = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      content: input,
      role: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    const currentInput = input;
    setInput("");
    setIsTyping(true);

    try {
      // Call the QA Agent through the API
      const response = await apiClient.chatWithAI({
        message: currentInput,
        agent_type: "qa"
      });

      const aiResponse: Message = {
        id: response.id,
        content: response.content,
        role: 'assistant',
        timestamp: new Date(response.timestamp)
      };
      
      setMessages(prev => [...prev, aiResponse]);
      
      // Try to parse test cases from the response with improved extraction
      try {
        const testCases = apiUtils.parseTestCasesFromResponse(response.content);
        
        if (testCases.length > 0) {
          // Generate test cases and notify parent component
          testCases.forEach(testCase => {
            onTestCaseGenerated(testCase);
          });
          
          toast({
            title: "Test Cases Generated",
            description: `Successfully extracted ${testCases.length} test case(s) and added them to your test suite.`,
            duration: 5000,
          });

          // Add a system message to indicate test cases were extracted
          const systemMessage: Message = {
            id: `system_${Date.now()}`,
            content: `✅ **Test Cases Extracted**: ${testCases.length} test case(s) have been automatically added to your Test Cases section. You can view and manage them by switching to the Test Cases tab.`,
            role: 'assistant',
            timestamp: new Date()
          };
          
          setMessages(prev => [...prev, systemMessage]);
        } else {
          // Log when no test cases were found for debugging
          console.log('No test cases extracted from response:', response.content.substring(0, 200) + '...');
        }
      } catch (extractionError) {
        console.error('Test case extraction failed:', extractionError);
        // Continue without test case extraction
      }
      
      setIsConnected(true);
    } catch (error) {
      console.error('Chat API error:', error);
      
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: `❌ ${apiUtils.handleApiError(error)}\n\nPlease ensure the backend API is running and try again.`,
        role: 'assistant',
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, errorMessage]);
      setIsConnected(false);
      
      toast({
        title: "Connection Error",
        description: "Unable to connect to AI agents. Please check if the backend is running.",
        variant: "destructive"
      });
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-border bg-gradient-card">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-gradient-primary">
              <Sparkles className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-foreground">AI Test Assistant</h2>
              <p className="text-sm text-muted-foreground">Powered by QA Agent</p>
            </div>
          </div>
          
          {/* Controls and Status */}
          <div className="flex items-center gap-3">
            {/* Chat Controls */}
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClearChat}
                className="h-8 w-8 p-0"
                title="Clear Chat"
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleExportChat}
                className="h-8 w-8 p-0"
                title="Export Chat"
              >
                <Download className="h-4 w-4" />
              </Button>
            </div>
            
            {/* Connection Status */}
            <div className="flex items-center gap-2">
              {isConnected ? (
                <div className="flex items-center gap-1 text-success text-sm">
                  <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
                  Connected
                </div>
              ) : (
                <div className="flex items-center gap-1 text-destructive text-sm">
                  <AlertCircle className="w-4 h-4" />
                  Disconnected
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex gap-3 animate-slide-up ${
                message.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {message.role === 'assistant' && (
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-primary flex items-center justify-center">
                  <Bot className="h-4 w-4 text-primary-foreground" />
                </div>
              )}
              
              <Card className={`p-3 max-w-[80%] shadow-card ${
                message.role === 'user' 
                  ? 'bg-primary text-primary-foreground' 
                  : 'bg-card border-border'
              }`}>
                <p className="text-sm leading-relaxed">{message.content}</p>
                <p className={`text-xs mt-2 ${
                  message.role === 'user' 
                    ? 'text-primary-foreground/70' 
                    : 'text-muted-foreground'
                }`}>
                  {message.timestamp.toLocaleTimeString()}
                </p>
              </Card>

              {message.role === 'user' && (
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-secondary flex items-center justify-center">
                  <User className="h-4 w-4 text-secondary-foreground" />
                </div>
              )}
            </div>
          ))}
          
          {isTyping && (
            <div className="flex gap-3 animate-slide-up">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-primary flex items-center justify-center">
                <Bot className="h-4 w-4 text-primary-foreground" />
              </div>
              <Card className="p-3 bg-card border-border shadow-card">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-primary rounded-full animate-type-indicator"></div>
                  <div className="w-2 h-2 bg-primary rounded-full animate-type-indicator" style={{ animationDelay: '0.2s' }}></div>
                  <div className="w-2 h-2 bg-primary rounded-full animate-type-indicator" style={{ animationDelay: '0.4s' }}></div>
                </div>
              </Card>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Input */}
      <div className="p-4 border-t border-border bg-gradient-card">
        <div className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Describe what you want to test..."
            className="flex-1 bg-input border-border focus:ring-primary"
            disabled={isTyping}
          />
          <Button
            onClick={handleSendMessage}
            disabled={!input.trim() || isTyping}
            className="bg-gradient-primary hover:shadow-glow transition-all duration-300"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};