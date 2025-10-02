/**
 * Test Case Storage Service
 * Handles persistent storage and synchronization of test cases
 */

import { TestCase } from './api';

export interface TestCaseStorageInfo {
  totalTestCases: number;
  storageUsed: number;
  lastUpdated: Date;
}

export class TestCaseStorageService {
  private static readonly STORAGE_KEY = 'test_cases_storage';
  private static readonly MAX_TEST_CASES = 1000;
  private static readonly STORAGE_VERSION = '1.0';

  /**
   * Save test cases to localStorage
   */
  static saveTestCases(testCases: TestCase[]): void {
    try {
      const storageData = {
        version: this.STORAGE_VERSION,
        testCases: testCases.map(tc => ({
          ...tc,
          createdAt: tc.createdAt?.toISOString() || new Date().toISOString()
        })),
        lastUpdated: new Date().toISOString(),
        metadata: {
          totalCount: testCases.length,
          generatedCount: testCases.filter(tc => tc.id.startsWith('tc_')).length,
          manualCount: testCases.filter(tc => !tc.id.startsWith('tc_')).length
        }
      };

      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(storageData));
      console.log(`Test cases saved: ${testCases.length} total`);
    } catch (error) {
      console.error('Failed to save test cases:', error);
      throw new Error('Failed to save test cases to storage');
    }
  }

  /**
   * Load test cases from localStorage
   */
  static loadTestCases(): TestCase[] {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (!stored) {
        return this.getDefaultTestCases();
      }

      const data = JSON.parse(stored);
      
      // Version compatibility check
      if (data.version !== this.STORAGE_VERSION) {
        console.warn('Test case storage version mismatch, migrating...');
        return this.migrateTestCases(data);
      }

      const testCases = data.testCases.map((tc: any) => ({
        ...tc,
        createdAt: tc.createdAt ? new Date(tc.createdAt) : new Date()
      }));

      console.log(`Test cases loaded: ${testCases.length} total`);
      return testCases;
    } catch (error) {
      console.error('Failed to load test cases:', error);
      return this.getDefaultTestCases();
    }
  }

  /**
   * Add a new test case
   */
  static addTestCase(testCase: TestCase): TestCase[] {
    try {
      const existingTestCases = this.loadTestCases();
      
      // Check for duplicates
      const isDuplicate = existingTestCases.some(tc => 
        tc.id === testCase.id || 
        (tc.title === testCase.title && tc.description === testCase.description)
      );

      if (isDuplicate) {
        console.warn('Duplicate test case detected, skipping:', testCase.title);
        return existingTestCases;
      }

      // Check storage limits
      if (existingTestCases.length >= this.MAX_TEST_CASES) {
        throw new Error(`Maximum test case limit (${this.MAX_TEST_CASES}) reached`);
      }

      const updatedTestCases = [...existingTestCases, {
        ...testCase,
        createdAt: testCase.createdAt || new Date()
      }];

      this.saveTestCases(updatedTestCases);
      return updatedTestCases;
    } catch (error) {
      console.error('Failed to add test case:', error);
      throw error;
    }
  }

  /**
   * Add multiple test cases
   */
  static addTestCases(testCases: TestCase[]): TestCase[] {
    try {
      const existingTestCases = this.loadTestCases();
      const newTestCases: TestCase[] = [];

      for (const testCase of testCases) {
        // Check for duplicates
        const isDuplicate = existingTestCases.some(tc => 
          tc.id === testCase.id || 
          (tc.title === testCase.title && tc.description === testCase.description)
        ) || newTestCases.some(tc => 
          tc.id === testCase.id || 
          (tc.title === testCase.title && tc.description === testCase.description)
        );

        if (!isDuplicate) {
          newTestCases.push({
            ...testCase,
            createdAt: testCase.createdAt || new Date()
          });
        }
      }

      // Check storage limits
      if (existingTestCases.length + newTestCases.length > this.MAX_TEST_CASES) {
        const allowedCount = this.MAX_TEST_CASES - existingTestCases.length;
        console.warn(`Storage limit reached, adding only ${allowedCount} of ${newTestCases.length} test cases`);
        newTestCases.splice(allowedCount);
      }

      const updatedTestCases = [...existingTestCases, ...newTestCases];
      this.saveTestCases(updatedTestCases);
      
      console.log(`Added ${newTestCases.length} new test cases`);
      return updatedTestCases;
    } catch (error) {
      console.error('Failed to add test cases:', error);
      throw error;
    }
  }

  /**
   * Update an existing test case
   */
  static updateTestCase(updatedTestCase: TestCase): TestCase[] {
    try {
      const existingTestCases = this.loadTestCases();
      const index = existingTestCases.findIndex(tc => tc.id === updatedTestCase.id);

      if (index === -1) {
        throw new Error(`Test case with ID ${updatedTestCase.id} not found`);
      }

      existingTestCases[index] = {
        ...updatedTestCase,
        createdAt: existingTestCases[index].createdAt // Preserve original creation date
      };

      this.saveTestCases(existingTestCases);
      return existingTestCases;
    } catch (error) {
      console.error('Failed to update test case:', error);
      throw error;
    }
  }

  /**
   * Delete a test case
   */
  static deleteTestCase(testCaseId: string): TestCase[] {
    try {
      const existingTestCases = this.loadTestCases();
      const filteredTestCases = existingTestCases.filter(tc => tc.id !== testCaseId);

      if (filteredTestCases.length === existingTestCases.length) {
        console.warn(`Test case with ID ${testCaseId} not found for deletion`);
        return existingTestCases;
      }

      this.saveTestCases(filteredTestCases);
      console.log(`Test case ${testCaseId} deleted`);
      return filteredTestCases;
    } catch (error) {
      console.error('Failed to delete test case:', error);
      throw error;
    }
  }

  /**
   * Delete multiple test cases
   */
  static deleteTestCases(testCaseIds: string[]): TestCase[] {
    try {
      const existingTestCases = this.loadTestCases();
      const filteredTestCases = existingTestCases.filter(tc => !testCaseIds.includes(tc.id));

      const deletedCount = existingTestCases.length - filteredTestCases.length;
      this.saveTestCases(filteredTestCases);
      
      console.log(`Deleted ${deletedCount} test cases`);
      return filteredTestCases;
    } catch (error) {
      console.error('Failed to delete test cases:', error);
      throw error;
    }
  }

  /**
   * Search test cases
   */
  static searchTestCases(query: string): TestCase[] {
    try {
      const testCases = this.loadTestCases();
      const lowercaseQuery = query.toLowerCase();

      return testCases.filter(tc => 
        tc.title.toLowerCase().includes(lowercaseQuery) ||
        tc.description.toLowerCase().includes(lowercaseQuery) ||
        tc.steps.some(step => step.toLowerCase().includes(lowercaseQuery)) ||
        tc.expectedResult.toLowerCase().includes(lowercaseQuery)
      );
    } catch (error) {
      console.error('Failed to search test cases:', error);
      return [];
    }
  }

  /**
   * Filter test cases by criteria
   */
  static filterTestCases(criteria: {
    status?: TestCase['status'][];
    priority?: TestCase['priority'][];
    dateRange?: { start: Date; end: Date };
  }): TestCase[] {
    try {
      const testCases = this.loadTestCases();

      return testCases.filter(tc => {
        // Status filter
        if (criteria.status && criteria.status.length > 0) {
          if (!criteria.status.includes(tc.status)) return false;
        }

        // Priority filter
        if (criteria.priority && criteria.priority.length > 0) {
          if (!criteria.priority.includes(tc.priority)) return false;
        }

        // Date range filter
        if (criteria.dateRange && tc.createdAt) {
          const tcDate = new Date(tc.createdAt);
          if (tcDate < criteria.dateRange.start || tcDate > criteria.dateRange.end) {
            return false;
          }
        }

        return true;
      });
    } catch (error) {
      console.error('Failed to filter test cases:', error);
      return [];
    }
  }

  /**
   * Get storage information
   */
  static getStorageInfo(): TestCaseStorageInfo {
    try {
      const testCases = this.loadTestCases();
      const storageData = localStorage.getItem(this.STORAGE_KEY) || '';
      const storageUsed = new Blob([storageData]).size;

      return {
        totalTestCases: testCases.length,
        storageUsed,
        lastUpdated: testCases.length > 0 ? new Date() : new Date(0)
      };
    } catch (error) {
      console.error('Failed to get storage info:', error);
      return {
        totalTestCases: 0,
        storageUsed: 0,
        lastUpdated: new Date(0)
      };
    }
  }

  /**
   * Export test cases
   */
  static exportTestCases(format: 'json' | 'csv' = 'json'): string {
    try {
      const testCases = this.loadTestCases();

      if (format === 'csv') {
        return this.exportToCSV(testCases);
      }

      return JSON.stringify({
        version: this.STORAGE_VERSION,
        exportDate: new Date().toISOString(),
        testCases,
        metadata: {
          totalCount: testCases.length,
          exportedBy: 'AI Test Automation Platform'
        }
      }, null, 2);
    } catch (error) {
      console.error('Failed to export test cases:', error);
      throw error;
    }
  }

  /**
   * Import test cases
   */
  static importTestCases(data: string, merge: boolean = true): TestCase[] {
    try {
      const importData = JSON.parse(data);
      
      if (!importData.testCases || !Array.isArray(importData.testCases)) {
        throw new Error('Invalid import data format');
      }

      const importedTestCases = importData.testCases.map((tc: any) => ({
        ...tc,
        createdAt: tc.createdAt ? new Date(tc.createdAt) : new Date(),
        id: merge ? tc.id : `imported_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      }));

      if (merge) {
        return this.addTestCases(importedTestCases);
      } else {
        this.saveTestCases(importedTestCases);
        return importedTestCases;
      }
    } catch (error) {
      console.error('Failed to import test cases:', error);
      throw error;
    }
  }

  /**
   * Clear all test cases
   */
  static clearAllTestCases(): void {
    try {
      localStorage.removeItem(this.STORAGE_KEY);
      console.log('All test cases cleared');
    } catch (error) {
      console.error('Failed to clear test cases:', error);
      throw error;
    }
  }

  /**
   * Private helper methods
   */
  private static getDefaultTestCases(): TestCase[] {
    return [
      {
        id: "default_1",
        title: "User Login Test",
        description: "Verify user can successfully log in with valid credentials",
        priority: "High",
        status: "Ready",
        steps: [
          "Navigate to login page",
          "Enter valid email and password",
          "Click login button",
          "Verify user is redirected to dashboard"
        ],
        expectedResult: "User should be logged in and redirected to dashboard",
        createdAt: new Date(),
      },
      {
        id: "default_2", 
        title: "Form Validation Test",
        description: "Test form validation for required fields",
        priority: "Medium",
        status: "Draft",
        steps: [
          "Navigate to contact form",
          "Leave required fields empty",
          "Submit the form",
          "Verify validation messages appear"
        ],
        expectedResult: "Appropriate validation messages should be displayed",
        createdAt: new Date(),
      }
    ];
  }

  private static migrateTestCases(oldData: any): TestCase[] {
    try {
      // Handle migration from older versions
      if (Array.isArray(oldData)) {
        // Direct array format
        return oldData.map((tc: any) => ({
          ...tc,
          createdAt: tc.createdAt ? new Date(tc.createdAt) : new Date()
        }));
      }

      if (oldData.testCases && Array.isArray(oldData.testCases)) {
        return oldData.testCases.map((tc: any) => ({
          ...tc,
          createdAt: tc.createdAt ? new Date(tc.createdAt) : new Date()
        }));
      }

      console.warn('Unable to migrate test cases, using defaults');
      return this.getDefaultTestCases();
    } catch (error) {
      console.error('Migration failed:', error);
      return this.getDefaultTestCases();
    }
  }

  private static exportToCSV(testCases: TestCase[]): string {
    const headers = ['ID', 'Title', 'Description', 'Priority', 'Status', 'Steps', 'Expected Result', 'Created At'];
    const rows = testCases.map(tc => [
      tc.id,
      tc.title,
      tc.description,
      tc.priority,
      tc.status,
      tc.steps.join('; '),
      tc.expectedResult,
      tc.createdAt?.toISOString() || ''
    ]);

    const csvContent = [headers, ...rows]
      .map(row => row.map(cell => `"${cell.toString().replace(/"/g, '""')}"`).join(','))
      .join('\n');

    return csvContent;
  }
}
