/**
 * Test Case Extraction Service
 * Advanced parsing and extraction of test cases from AI responses
 */

import { TestCase } from './api';

export interface ExtractedTestCase {
  id: string;
  title: string;
  description: string;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  status: 'Draft' | 'Ready' | 'Running' | 'Passed' | 'Failed';
  steps: string[];
  expectedResult: string;
  createdAt: Date;
  executionTime?: number;
}

export interface TestCaseExtractionResult {
  testCases: ExtractedTestCase[];
  extractionMethod: 'json' | 'markdown' | 'structured_text' | 'fallback';
  confidence: number;
  rawContent: string;
}

export class TestCaseExtractor {
  private static readonly TEST_CASE_PATTERNS = {
    // JSON pattern for structured test cases
    JSON_PATTERN: /\{[\s\S]*?"test_cases"[\s\S]*?\}/gi,
    
    // Markdown patterns
    MARKDOWN_TITLE: /^#{1,3}\s*(.+?)$/gm,
    MARKDOWN_STEPS: /^\d+\.\s*(.+?)$/gm,
    MARKDOWN_EXPECTED: /(?:expected|result|outcome):\s*(.+?)$/gmi,
    
    // Structured text patterns
    TITLE_PATTERN: /(?:title|test\s*case|scenario):\s*(.+?)$/gmi,
    DESCRIPTION_PATTERN: /(?:description|summary):\s*(.+?)$/gmi,
    STEPS_PATTERN: /(?:steps|actions|procedure):\s*([\s\S]*?)(?=(?:expected|result|title|description|$))/gmi,
    EXPECTED_PATTERN: /(?:expected\s*result|expected\s*outcome|result):\s*(.+?)$/gmi,
    PRIORITY_PATTERN: /(?:priority|importance):\s*(low|medium|high|critical)/gmi,
  };

  /**
   * Main extraction method that tries multiple approaches
   */
  static extractTestCases(response: string): TestCaseExtractionResult {
    const cleanResponse = this.cleanResponse(response);
    
    // Try JSON extraction first
    const jsonResult = this.extractFromJSON(cleanResponse);
    if (jsonResult.testCases.length > 0) {
      return { ...jsonResult, rawContent: response };
    }

    // Try markdown extraction
    const markdownResult = this.extractFromMarkdown(cleanResponse);
    if (markdownResult.testCases.length > 0) {
      return { ...markdownResult, rawContent: response };
    }

    // Try structured text extraction
    const structuredResult = this.extractFromStructuredText(cleanResponse);
    if (structuredResult.testCases.length > 0) {
      return { ...structuredResult, rawContent: response };
    }

    // Fallback: create a single test case from the response
    return this.createFallbackTestCase(cleanResponse, response);
  }

  /**
   * Clean and normalize the response text
   */
  private static cleanResponse(response: string): string {
    return response
      .replace(/```[\s\S]*?```/g, '') // Remove code blocks
      .replace(/\*\*(.*?)\*\*/g, '$1') // Remove bold markdown
      .replace(/\*(.*?)\*/g, '$1') // Remove italic markdown
      .trim();
  }

  /**
   * Extract test cases from JSON format
   */
  private static extractFromJSON(response: string): Omit<TestCaseExtractionResult, 'rawContent'> {
    try {
      const jsonMatches = response.match(this.TEST_CASE_PATTERNS.JSON_PATTERN);
      
      if (!jsonMatches) {
        return { testCases: [], extractionMethod: 'json', confidence: 0 };
      }

      for (const jsonMatch of jsonMatches) {
        try {
          const parsed = JSON.parse(jsonMatch);
          
          if (parsed.test_cases && Array.isArray(parsed.test_cases)) {
            const testCases = parsed.test_cases.map((tc: any, index: number) => 
              this.normalizeTestCase(tc, index)
            );
            
            return {
              testCases,
              extractionMethod: 'json',
              confidence: 0.9
            };
          }
        } catch (parseError) {
          console.warn('Failed to parse JSON match:', parseError);
          continue;
        }
      }
      
      return { testCases: [], extractionMethod: 'json', confidence: 0 };
    } catch (error) {
      console.error('JSON extraction failed:', error);
      return { testCases: [], extractionMethod: 'json', confidence: 0 };
    }
  }

  /**
   * Extract test cases from markdown format
   */
  private static extractFromMarkdown(response: string): Omit<TestCaseExtractionResult, 'rawContent'> {
    try {
      const sections = this.splitIntoSections(response);
      const testCases: ExtractedTestCase[] = [];

      for (let i = 0; i < sections.length; i++) {
        const section = sections[i];
        const testCase = this.extractTestCaseFromSection(section, i);
        
        if (testCase) {
          testCases.push(testCase);
        }
      }

      return {
        testCases,
        extractionMethod: 'markdown',
        confidence: testCases.length > 0 ? 0.8 : 0
      };
    } catch (error) {
      console.error('Markdown extraction failed:', error);
      return { testCases: [], extractionMethod: 'markdown', confidence: 0 };
    }
  }

  /**
   * Extract test cases from structured text
   */
  private static extractFromStructuredText(response: string): Omit<TestCaseExtractionResult, 'rawContent'> {
    try {
      const testCases: ExtractedTestCase[] = [];
      
      // Look for test case indicators
      const testCaseIndicators = [
        'test case',
        'scenario',
        'test scenario',
        'test:',
        'scenario:',
      ];

      const lines = response.split('\n');
      let currentTestCase: Partial<ExtractedTestCase> | null = null;
      let testCaseIndex = 0;

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        
        if (!line) continue;

        // Check if this line starts a new test case
        const isNewTestCase = testCaseIndicators.some(indicator => 
          line.toLowerCase().includes(indicator.toLowerCase())
        );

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

      return {
        testCases,
        extractionMethod: 'structured_text',
        confidence: testCases.length > 0 ? 0.7 : 0
      };
    } catch (error) {
      console.error('Structured text extraction failed:', error);
      return { testCases: [], extractionMethod: 'structured_text', confidence: 0 };
    }
  }

  /**
   * Create a fallback test case when other methods fail
   */
  private static createFallbackTestCase(cleanResponse: string, originalResponse: string): TestCaseExtractionResult {
    const testCase: ExtractedTestCase = {
      id: `tc_${Date.now()}`,
      title: 'AI Generated Test Case',
      description: 'Test case generated from AI conversation',
      priority: 'Medium',
      status: 'Draft',
      steps: this.extractStepsFromText(cleanResponse),
      expectedResult: this.extractExpectedResultFromText(cleanResponse),
      createdAt: new Date(),
    };

    return {
      testCases: [testCase],
      extractionMethod: 'fallback',
      confidence: 0.3,
      rawContent: originalResponse
    };
  }

  /**
   * Normalize a test case object to match our interface
   */
  private static normalizeTestCase(tc: any, index: number): ExtractedTestCase {
    return {
      id: tc.id || tc.test_id || tc.testId || `tc_${Date.now()}_${index}`,
      title: tc.title || tc.name || tc.test_name || tc.testName || tc.scenario || `Test Case ${index + 1}`,
      description: tc.description || tc.summary || tc.test_description || tc.testDescription || tc.objective || 'Generated test case',
      priority: this.normalizePriority(tc.priority || tc.test_priority || tc.testPriority),
      status: 'Draft',
      steps: this.normalizeSteps(tc.steps || tc.test_steps || tc.testSteps || tc.actions || tc.procedure || tc.test_actions || []),
      expectedResult: tc.expected_outcome || tc.expectedResult || tc.expected_result || tc.expected || tc.result || tc.expectedOutcome || 'Test should pass',
      createdAt: new Date(),
    };
  }

  /**
   * Normalize priority value
   */
  private static normalizePriority(priority: any): 'Low' | 'Medium' | 'High' | 'Critical' {
    if (typeof priority !== 'string') return 'Medium';
    
    const p = priority.toLowerCase();
    if (p.includes('low')) return 'Low';
    if (p.includes('high')) return 'High';
    if (p.includes('critical')) return 'Critical';
    return 'Medium';
  }

  /**
   * Normalize steps array
   */
  private static normalizeSteps(steps: any[]): string[] {
    if (!Array.isArray(steps)) return [];
    
    return steps.map(step => {
      if (typeof step === 'string') return step;
      if (step.action) return step.action;
      if (step.step) return step.step;
      if (step.description) return step.description;
      return String(step);
    }).filter(step => step.trim().length > 0);
  }

  /**
   * Split response into sections for markdown parsing
   */
  private static splitIntoSections(response: string): string[] {
    const sections = response.split(/(?=^#{1,3}\s)/gm);
    return sections.filter(section => section.trim().length > 0);
  }

  /**
   * Extract test case from a markdown section
   */
  private static extractTestCaseFromSection(section: string, index: number): ExtractedTestCase | null {
    const lines = section.split('\n').map(line => line.trim()).filter(line => line);
    
    if (lines.length === 0) return null;

    const title = this.extractTitleFromMarkdown(lines[0]) || `Test Case ${index + 1}`;
    const steps: string[] = [];
    let description = '';
    let expectedResult = '';

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];
      
      if (/^\d+\.\s/.test(line)) {
        steps.push(line.replace(/^\d+\.\s/, ''));
      } else if (line.toLowerCase().includes('expected')) {
        expectedResult = line.replace(/^.*?expected.*?:?\s*/i, '');
      } else if (!description && line.length > 10) {
        description = line;
      }
    }

    if (steps.length === 0 && !description) return null;

    return {
      id: `tc_${Date.now()}_${index}`,
      title,
      description: description || 'Generated from AI response',
      priority: 'Medium',
      status: 'Draft',
      steps: steps.length > 0 ? steps : ['Navigate to application', 'Perform test actions'],
      expectedResult: expectedResult || 'Test should complete successfully',
      createdAt: new Date(),
    };
  }

  /**
   * Extract title from markdown header
   */
  private static extractTitleFromMarkdown(line: string): string | null {
    const match = line.match(/^#{1,3}\s*(.+?)$/);
    return match ? match[1].trim() : null;
  }

  /**
   * Extract title from a line of text
   */
  private static extractTitleFromLine(line: string): string {
    // Remove common prefixes
    return line
      .replace(/^(?:test\s*case|scenario|test):\s*/i, '')
      .replace(/^\d+\.\s*/, '')
      .trim() || 'Generated Test Case';
  }

  /**
   * Add content to current test case being built
   */
  private static addContentToTestCase(testCase: Partial<ExtractedTestCase>, line: string): void {
    if (/^\d+\.\s/.test(line)) {
      // This is a step
      if (!testCase.steps) testCase.steps = [];
      testCase.steps.push(line.replace(/^\d+\.\s/, ''));
    } else if (line.toLowerCase().includes('expected')) {
      testCase.expectedResult = line.replace(/^.*?expected.*?:?\s*/i, '');
    } else if (line.toLowerCase().includes('description')) {
      testCase.description = line.replace(/^.*?description.*?:?\s*/i, '');
    } else if (!testCase.description && line.length > 10) {
      testCase.description = line;
    }
  }

  /**
   * Check if a partial test case has enough information
   */
  private static isValidTestCase(testCase: Partial<ExtractedTestCase>): boolean {
    return !!(testCase.title && (testCase.steps?.length || testCase.description));
  }

  /**
   * Complete a partial test case with defaults
   */
  private static completeTestCase(testCase: Partial<ExtractedTestCase>, index: number): ExtractedTestCase {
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
  }

  /**
   * Extract steps from free text
   */
  private static extractStepsFromText(text: string): string[] {
    const steps: string[] = [];
    
    // Look for numbered lists
    const numberedSteps = text.match(/^\d+\.\s*(.+?)$/gm);
    if (numberedSteps) {
      return numberedSteps.map(step => step.replace(/^\d+\.\s*/, ''));
    }

    // Look for bullet points
    const bulletSteps = text.match(/^[-*]\s*(.+?)$/gm);
    if (bulletSteps) {
      return bulletSteps.map(step => step.replace(/^[-*]\s*/, ''));
    }

    // Look for action words
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 5);
    for (const sentence of sentences) {
      if (/\b(navigate|click|enter|type|select|verify|check|test|open|close|submit)\b/i.test(sentence)) {
        steps.push(sentence.trim());
      }
    }

    return steps.length > 0 ? steps : ['Navigate to application', 'Perform test actions', 'Verify results'];
  }

  /**
   * Extract expected result from text
   */
  private static extractExpectedResultFromText(text: string): string {
    const expectedPatterns = [
      /(?:expected|should|result):\s*(.+?)(?:\.|$)/i,
      /(?:the\s+)?(?:user|system|application)\s+should\s+(.+?)(?:\.|$)/i,
      /(?:verify|ensure|check)\s+(?:that\s+)?(.+?)(?:\.|$)/i,
    ];

    for (const pattern of expectedPatterns) {
      const match = text.match(pattern);
      if (match) {
        return match[1].trim();
      }
    }

    return 'Test should complete successfully';
  }
}
