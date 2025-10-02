/**
 * API Service Layer for AI Test Automation Platform
 * Handles all communication with the FastAPI backend
 */

import { TestCaseExtractor } from './testCaseExtractor';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

// Types
export interface ChatMessage {
  id: string;
  content: string;
  role: 'user' | 'assistant';
  timestamp: Date;
}

export interface ChatRequest {
  message: string;
  agent_type?: string;
}

export interface ChatResponse {
  id: string;
  content: string;
  role: string;
  timestamp: string;
  agent_used: string;
}

export interface TestCase {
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

export interface TestExecutionRequest {
  testCaseIds: string[];
  testCases: TestCase[];
}

export interface TestExecutionResponse {
  executionId: string;
  status: string;
  results: {
    execution_summary: {
      total_tests: number;
      execution_id: string;
      timestamp: string;
    };
    agent_response: string;
    test_cases: any[];
  };
  timestamp: string;
}

export interface POMGenerationRequest {
  requirements: string;
  projectName?: string;
}

export interface POMGenerationResponse {
  projectStructure: {
    name: string;
    type: string;
    structure: Record<string, string>;
  };
  files: {
    framework_content: string;
    generated_at: string;
    requirements: string;
  };
  timestamp: string;
}

export interface ApiError {
  error: string;
  timestamp: string;
  path: string;
  message?: string;
}

// API Client Class
class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    
    const defaultOptions: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    };

    const config = { ...defaultOptions, ...options };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        const errorData: ApiError = await response.json();
        throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error(`API request failed: ${url}`, error);
      throw error;
    }
  }

  // Health Check
  async healthCheck() {
    return this.request('/health');
  }

  // Chat with AI (QA Agent)
  async chatWithAI(request: ChatRequest): Promise<ChatResponse> {
    return this.request<ChatResponse>('/api/chat', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  // Execute Test Cases (Test Executor Agent)
  async executeTestCases(request: TestExecutionRequest): Promise<TestExecutionResponse> {
    return this.request<TestExecutionResponse>('/api/test-cases/execute', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  // Generate POM Framework (POM Agent)
  async generatePOMFramework(request: POMGenerationRequest): Promise<POMGenerationResponse> {
    return this.request<POMGenerationResponse>('/api/pom/generate', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  // Get Agent Status
  async getAgentStatus() {
    return this.request('/api/agents/status');
  }

  // Get Available Commands
  async getAvailableCommands() {
    return this.request('/api/agents/commands');
  }
}

// Create and export API client instance
export const apiClient = new ApiClient();

// Utility functions for common operations
export const apiUtils = {
  /**
   * Parse test cases from AI response using advanced extraction
   */
  parseTestCasesFromResponse(response: string): TestCase[] {
    try {
      const extractionResult = TestCaseExtractor.extractTestCases(response);
      
      // Log extraction details for debugging
      console.log(`Test case extraction: method=${extractionResult.extractionMethod}, confidence=${extractionResult.confidence}, count=${extractionResult.testCases.length}`);
      
      return extractionResult.testCases;
    } catch (error) {
      console.error('Failed to parse test cases from response:', error);
      
      // Fallback to simple extraction
      return this.fallbackTestCaseExtraction(response);
    }
  },

  /**
   * Fallback test case extraction when advanced extraction fails
   */
  fallbackTestCaseExtraction(response: string): TestCase[] {
    try {
      // Try to extract JSON from the response (multiple patterns)
      const jsonPatterns = [
        /\{[\s\S]*?"test_cases"[\s\S]*?\}/gi,
        /\{[\s\S]*?"testCases"[\s\S]*?\}/gi,
        /\{[\s\S]*?"tests"[\s\S]*?\}/gi,
        /\[[\s\S]*?\{[\s\S]*?"title"[\s\S]*?\}[\s\S]*?\]/gi
      ];

      for (const pattern of jsonPatterns) {
        const jsonMatches = response.match(pattern);
        if (jsonMatches) {
          for (const jsonMatch of jsonMatches) {
            try {
              const parsed = JSON.parse(jsonMatch);
              
              // Handle different JSON structures
              let testCasesArray = null;
              if (parsed.test_cases && Array.isArray(parsed.test_cases)) {
                testCasesArray = parsed.test_cases;
              } else if (parsed.testCases && Array.isArray(parsed.testCases)) {
                testCasesArray = parsed.testCases;
              } else if (parsed.tests && Array.isArray(parsed.tests)) {
                testCasesArray = parsed.tests;
              } else if (Array.isArray(parsed)) {
                testCasesArray = parsed;
              }

              if (testCasesArray) {
                return testCasesArray.map((tc: any, index: number) => ({
                  id: tc.id || tc.test_id || tc.testId || `tc_${Date.now()}_${index}`,
                  title: tc.title || tc.name || tc.test_name || tc.testName || tc.scenario || `Test Case ${index + 1}`,
                  description: tc.description || tc.summary || tc.test_description || tc.testDescription || tc.objective || 'Generated test case',
                  priority: this.normalizePriority(tc.priority || tc.test_priority || tc.testPriority) || 'Medium',
                  status: 'Draft' as const,
                  steps: this.normalizeSteps(tc.steps || tc.test_steps || tc.testSteps || tc.actions || tc.procedure || tc.test_actions || []),
                  expectedResult: tc.expected_outcome || tc.expectedResult || tc.expected_result || tc.expected || tc.result || tc.expectedOutcome || 'Test should pass',
                  createdAt: new Date(),
                }));
              }
            } catch (parseError) {
              console.warn('Failed to parse JSON match:', parseError);
              continue;
            }
          }
        }
      }
      
      // Try to extract test cases from markdown-like format
      const markdownTestCases = this.extractFromMarkdownFormat(response);
      if (markdownTestCases.length > 0) {
        return markdownTestCases;
      }
      
      // Create a single test case from the response
      return [{
        id: `tc_${Date.now()}`,
        title: 'AI Generated Test Case',
        description: 'Test case generated from AI response',
        priority: 'Medium' as const,
        status: 'Draft' as const,
        steps: this.extractStepsFromResponse(response),
        expectedResult: this.extractExpectedFromResponse(response),
        createdAt: new Date(),
      }];
    } catch (error) {
      console.error('Fallback test case extraction failed:', error);
      return [];
    }
  },

  /**
   * Extract test cases from markdown-like format
   */
  extractFromMarkdownFormat(response: string): TestCase[] {
    const testCases: TestCase[] = [];
    const lines = response.split('\n');
    let currentTestCase: Partial<TestCase> | null = null;
    let testCaseIndex = 0;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      
      if (!line) continue;

      // Check if this line starts a new test case
      const testCaseIndicators = [
        /^#{1,3}\s*test\s*case/i,
        /^#{1,3}\s*scenario/i,
        /^test\s*case\s*\d*/i,
        /^scenario\s*\d*/i,
        /^\d+\.\s*test/i
      ];

      const isNewTestCase = testCaseIndicators.some(pattern => pattern.test(line));

      if (isNewTestCase) {
        // Save previous test case if exists
        if (currentTestCase && this.isValidTestCase(currentTestCase)) {
          testCases.push(this.completeTestCase(currentTestCase, testCaseIndex++));
        }

        // Start new test case
        currentTestCase = {
          title: this.extractTitleFromLine(line),
          steps: [],
        };
      } else if (currentTestCase) {
        // Add content to current test case
        this.addContentToTestCase(currentTestCase, line);
      }
    }

    // Add the last test case
    if (currentTestCase && this.isValidTestCase(currentTestCase)) {
      testCases.push(this.completeTestCase(currentTestCase, testCaseIndex));
    }

    return testCases;
  },

  /**
   * Extract steps from response text
   */
  extractStepsFromResponse(response: string): string[] {
    const steps: string[] = [];
    
    // Look for numbered lists
    const numberedSteps = response.match(/^\d+\.\s*(.+?)$/gm);
    if (numberedSteps && numberedSteps.length > 0) {
      return numberedSteps.map(step => step.replace(/^\d+\.\s*/, '').trim());
    }

    // Look for bullet points
    const bulletSteps = response.match(/^[-*]\s*(.+?)$/gm);
    if (bulletSteps && bulletSteps.length > 0) {
      return bulletSteps.map(step => step.replace(/^[-*]\s*/, '').trim());
    }

    // Look for action words in sentences
    const sentences = response.split(/[.!?]+/).filter(s => s.trim().length > 5);
    for (const sentence of sentences) {
      if (/\b(navigate|click|enter|type|select|verify|check|test|open|close|submit|login|logout|fill|press|wait|scroll|hover)\b/i.test(sentence)) {
        steps.push(sentence.trim());
      }
    }

    return steps.length > 0 ? steps : ['Navigate to application', 'Perform test actions', 'Verify results'];
  },

  /**
   * Extract expected result from response text
   */
  extractExpectedFromResponse(response: string): string {
    const expectedPatterns = [
      /(?:expected|should|result):\s*(.+?)(?:\.|$)/i,
      /(?:the\s+)?(?:user|system|application)\s+should\s+(.+?)(?:\.|$)/i,
      /(?:verify|ensure|check)\s+(?:that\s+)?(.+?)(?:\.|$)/i,
      /(?:outcome|result):\s*(.+?)(?:\.|$)/i,
    ];

    for (const pattern of expectedPatterns) {
      const match = response.match(pattern);
      if (match) {
        return match[1].trim();
      }
    }

    return 'Test should complete successfully';
  },

  /**
   * Normalize priority value
   */
  normalizePriority(priority: any): 'Low' | 'Medium' | 'High' | 'Critical' {
    if (typeof priority !== 'string') return 'Medium';
    
    const p = priority.toLowerCase();
    if (p.includes('low')) return 'Low';
    if (p.includes('high')) return 'High';
    if (p.includes('critical')) return 'Critical';
    return 'Medium';
  },

  /**
   * Normalize steps array
   */
  normalizeSteps(steps: any[]): string[] {
    if (!Array.isArray(steps)) return [];
    
    return steps.map(step => {
      if (typeof step === 'string') return step;
      if (step.action) return step.action;
      if (step.step) return step.step;
      if (step.description) return step.description;
      return String(step);
    }).filter(step => step.trim().length > 0);
  },

  /**
   * Extract title from a line of text
   */
  extractTitleFromLine(line: string): string {
    return line
      .replace(/^#{1,3}\s*/, '') // Remove markdown headers
      .replace(/^(?:test\s*case|scenario|test):\s*/i, '') // Remove prefixes
      .replace(/^\d+\.\s*/, '') // Remove numbering
      .trim() || 'Generated Test Case';
  },

  /**
   * Add content to current test case being built
   */
  addContentToTestCase(testCase: Partial<TestCase>, line: string): void {
    if (/^\d+\.\s/.test(line)) {
      // This is a step
      if (!testCase.steps) testCase.steps = [];
      testCase.steps.push(line.replace(/^\d+\.\s/, ''));
    } else if (line.toLowerCase().includes('expected')) {
      testCase.expectedResult = line.replace(/^.*?expected.*?:?\s*/i, '');
    } else if (line.toLowerCase().includes('description')) {
      testCase.description = line.replace(/^.*?description.*?:?\s*/i, '');
    } else if (line.toLowerCase().includes('priority')) {
      const priorityMatch = line.match(/priority:\s*(low|medium|high|critical)/i);
      if (priorityMatch) {
        testCase.priority = this.normalizePriority(priorityMatch[1]);
      }
    } else if (!testCase.description && line.length > 10) {
      testCase.description = line;
    }
  },

  /**
   * Check if a partial test case has enough information
   */
  isValidTestCase(testCase: Partial<TestCase>): boolean {
    return !!(testCase.title && (testCase.steps?.length || testCase.description));
  },

  /**
   * Complete a partial test case with defaults
   */
  completeTestCase(testCase: Partial<TestCase>, index: number): TestCase {
    return {
      id: testCase.id || `tc_${Date.now()}_${index}`,
      title: testCase.title || `Test Case ${index + 1}`,
      description: testCase.description || 'Generated test case',
      priority: testCase.priority || 'Medium',
      status: 'Draft',
      steps: testCase.steps && testCase.steps.length > 0 
        ? testCase.steps 
        : ['Navigate to application', 'Perform test actions'],
      expectedResult: testCase.expectedResult || 'Test should complete successfully',
      createdAt: new Date(),
    };
  },

  /**
   * Format test execution results
   */
  formatExecutionResults(response: TestExecutionResponse): string {
    const { results } = response;
    const summary = results.execution_summary;
    
    return `
Test Execution Complete!

Execution ID: ${summary.execution_id}
Total Tests: ${summary.total_tests}
Timestamp: ${new Date(summary.timestamp).toLocaleString()}

Agent Response:
${results.agent_response}
    `.trim();
  },

  /**
   * Check if API is available
   */
  async checkApiAvailability(): Promise<boolean> {
    try {
      await apiClient.healthCheck();
      return true;
    } catch (error) {
      console.error('API not available:', error);
      return false;
    }
  },

  /**
   * Handle API errors gracefully
   */
  handleApiError(error: unknown): string {
    if (error instanceof Error) {
      if (error.message.includes('fetch')) {
        return 'Unable to connect to the API server. Please ensure the backend is running.';
      }
      return error.message;
    }
    return 'An unexpected error occurred. Please try again.';
  }
};

export default apiClient;
