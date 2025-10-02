/**
 * Test Case Extractor Tests
 * Verify the test case extraction functionality works correctly
 */

import { TestCaseExtractor } from '../testCaseExtractor';

describe('TestCaseExtractor', () => {
  describe('JSON extraction', () => {
    it('should extract test cases from valid JSON response', () => {
      const jsonResponse = `
        Here are the test cases for your login functionality:
        
        {
          "test_cases": [
            {
              "id": "tc_001",
              "title": "Valid Login Test",
              "description": "Test successful login with valid credentials",
              "priority": "high",
              "test_steps": [
                {"action": "Navigate to login page"},
                {"action": "Enter valid username"},
                {"action": "Enter valid password"},
                {"action": "Click login button"}
              ],
              "expected_outcome": "User should be logged in successfully"
            }
          ]
        }
      `;

      const result = TestCaseExtractor.extractTestCases(jsonResponse);
      
      expect(result.testCases).toHaveLength(1);
      expect(result.extractionMethod).toBe('json');
      expect(result.confidence).toBe(0.9);
      expect(result.testCases[0].title).toBe('Valid Login Test');
      expect(result.testCases[0].steps).toHaveLength(4);
    });

    it('should handle malformed JSON gracefully', () => {
      const malformedResponse = `
        {
          "test_cases": [
            {
              "title": "Test Case"
              "missing_comma": true
            }
          ]
        }
      `;

      const result = TestCaseExtractor.extractTestCases(malformedResponse);
      
      // Should fall back to other extraction methods
      expect(result.testCases).toHaveLength(1);
      expect(result.extractionMethod).not.toBe('json');
    });
  });

  describe('Markdown extraction', () => {
    it('should extract test cases from markdown format', () => {
      const markdownResponse = `
        # Login Test Case
        
        This test verifies the login functionality.
        
        1. Navigate to the login page
        2. Enter valid credentials
        3. Click the login button
        4. Verify successful login
        
        Expected: User should be redirected to dashboard
        
        # Registration Test Case
        
        Test user registration process.
        
        1. Go to registration page
        2. Fill in user details
        3. Submit the form
        
        Expected: Account should be created
      `;

      const result = TestCaseExtractor.extractTestCases(markdownResponse);
      
      expect(result.testCases.length).toBeGreaterThan(0);
      expect(result.extractionMethod).toBe('markdown');
      expect(result.testCases[0].steps.length).toBeGreaterThan(0);
    });
  });

  describe('Structured text extraction', () => {
    it('should extract test cases from structured text', () => {
      const structuredResponse = `
        Test Case: User Authentication
        Description: Verify user can log in with valid credentials
        
        Steps:
        1. Open the application
        2. Navigate to login page
        3. Enter username and password
        4. Click login button
        
        Expected Result: User should be authenticated and redirected
        
        Test Case: Password Reset
        Description: Test password reset functionality
        
        Steps:
        1. Click forgot password link
        2. Enter email address
        3. Check email for reset link
        
        Expected Result: Password reset email should be sent
      `;

      const result = TestCaseExtractor.extractTestCases(structuredResponse);
      
      expect(result.testCases.length).toBeGreaterThan(0);
      expect(result.extractionMethod).toBe('structured_text');
    });
  });

  describe('Fallback extraction', () => {
    it('should create fallback test case for unstructured text', () => {
      const unstructuredResponse = `
        You should test the login functionality by going to the page,
        entering credentials, and clicking submit. Make sure it works properly.
      `;

      const result = TestCaseExtractor.extractTestCases(unstructuredResponse);
      
      expect(result.testCases).toHaveLength(1);
      expect(result.extractionMethod).toBe('fallback');
      expect(result.confidence).toBe(0.3);
      expect(result.testCases[0].title).toBe('AI Generated Test Case');
    });
  });

  describe('Edge cases', () => {
    it('should handle empty input', () => {
      const result = TestCaseExtractor.extractTestCases('');
      
      expect(result.testCases).toHaveLength(1);
      expect(result.extractionMethod).toBe('fallback');
    });

    it('should handle null/undefined input', () => {
      const result1 = TestCaseExtractor.extractTestCases(null as any);
      const result2 = TestCaseExtractor.extractTestCases(undefined as any);
      
      expect(result1.testCases).toHaveLength(1);
      expect(result2.testCases).toHaveLength(1);
    });

    it('should clean markdown formatting', () => {
      const markdownResponse = `
        **Test Case**: Login Test
        *Description*: Test login functionality
        
        \`\`\`javascript
        // This code block should be removed
        console.log('test');
        \`\`\`
        
        Steps:
        1. Navigate to page
        2. Enter credentials
      `;

      const result = TestCaseExtractor.extractTestCases(markdownResponse);
      
      expect(result.testCases).toHaveLength(1);
      // Code blocks should be removed from processing
      expect(result.rawContent).toContain('```');
    });
  });

  describe('Priority normalization', () => {
    it('should normalize priority values correctly', () => {
      const responses = [
        '{"test_cases": [{"title": "Test", "priority": "LOW", "test_steps": ["step1"]}]}',
        '{"test_cases": [{"title": "Test", "priority": "high", "test_steps": ["step1"]}]}',
        '{"test_cases": [{"title": "Test", "priority": "Critical", "test_steps": ["step1"]}]}',
        '{"test_cases": [{"title": "Test", "priority": "unknown", "test_steps": ["step1"]}]}'
      ];

      const results = responses.map(r => TestCaseExtractor.extractTestCases(r));
      
      expect(results[0].testCases[0].priority).toBe('Low');
      expect(results[1].testCases[0].priority).toBe('High');
      expect(results[2].testCases[0].priority).toBe('Critical');
      expect(results[3].testCases[0].priority).toBe('Medium'); // default
    });
  });
});
