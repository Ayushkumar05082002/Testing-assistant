/**
 * Chat Persistence Service
 * Handles storing and retrieving chat messages across tab navigation
 */

export interface Message {
  id: string;
  content: string;
  role: 'user' | 'assistant';
  timestamp: Date;
}

export interface ChatSession {
  id: string;
  messages: Message[];
  lastUpdated: Date;
  isActive: boolean;
}

export class ChatPersistenceService {
  private static readonly STORAGE_KEY = 'ai_chat_session';
  private static readonly MAX_SESSIONS = 5;
  private static readonly SESSION_EXPIRY_HOURS = 24;

  /**
   * Save messages to localStorage
   */
  static saveMessages(messages: Message[]): void {
    try {
      const session: ChatSession = {
        id: this.getCurrentSessionId(),
        messages: messages.map(msg => ({
          ...msg,
          timestamp: new Date(msg.timestamp) // Ensure timestamp is a Date object
        })),
        lastUpdated: new Date(),
        isActive: true
      };

      const existingSessions = this.getAllSessions();
      const updatedSessions = this.updateOrAddSession(existingSessions, session);
      
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(updatedSessions));
      
      console.log(`Chat session saved: ${messages.length} messages`);
    } catch (error) {
      console.error('Failed to save chat messages:', error);
    }
  }

  /**
   * Load messages from localStorage
   */
  static loadMessages(): Message[] {
    try {
      const sessions = this.getAllSessions();
      const activeSession = sessions.find(session => session.isActive);
      
      if (activeSession && this.isSessionValid(activeSession)) {
        console.log(`Chat session loaded: ${activeSession.messages.length} messages`);
        return activeSession.messages.map(msg => ({
          ...msg,
          timestamp: new Date(msg.timestamp)
        }));
      }
      
      // Return default welcome message if no valid session
      return this.getDefaultMessages();
    } catch (error) {
      console.error('Failed to load chat messages:', error);
      return this.getDefaultMessages();
    }
  }

  /**
   * Clear all stored messages
   */
  static clearMessages(): void {
    try {
      const sessions = this.getAllSessions();
      const clearedSessions = sessions.map(session => ({
        ...session,
        isActive: false
      }));
      
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(clearedSessions));
      console.log('Chat messages cleared');
    } catch (error) {
      console.error('Failed to clear chat messages:', error);
    }
  }

  /**
   * Get chat history for display
   */
  static getChatHistory(): ChatSession[] {
    try {
      const sessions = this.getAllSessions();
      return sessions
        .filter(session => this.isSessionValid(session))
        .sort((a, b) => new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime())
        .slice(0, this.MAX_SESSIONS);
    } catch (error) {
      console.error('Failed to get chat history:', error);
      return [];
    }
  }

  /**
   * Start a new chat session
   */
  static startNewSession(): void {
    try {
      const sessions = this.getAllSessions();
      
      // Mark all existing sessions as inactive
      const updatedSessions = sessions.map(session => ({
        ...session,
        isActive: false
      }));

      // Create new active session
      const newSession: ChatSession = {
        id: this.generateSessionId(),
        messages: this.getDefaultMessages(),
        lastUpdated: new Date(),
        isActive: true
      };

      updatedSessions.push(newSession);
      
      // Keep only the most recent sessions
      const trimmedSessions = updatedSessions
        .sort((a, b) => new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime())
        .slice(0, this.MAX_SESSIONS);

      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(trimmedSessions));
      console.log('New chat session started');
    } catch (error) {
      console.error('Failed to start new session:', error);
    }
  }

  /**
   * Switch to an existing session
   */
  static switchToSession(sessionId: string): Message[] {
    try {
      const sessions = this.getAllSessions();
      const targetSession = sessions.find(session => session.id === sessionId);
      
      if (!targetSession || !this.isSessionValid(targetSession)) {
        console.warn(`Session ${sessionId} not found or invalid`);
        return this.getDefaultMessages();
      }

      // Mark target session as active and others as inactive
      const updatedSessions = sessions.map(session => ({
        ...session,
        isActive: session.id === sessionId
      }));

      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(updatedSessions));
      
      console.log(`Switched to session: ${sessionId}`);
      return targetSession.messages.map(msg => ({
        ...msg,
        timestamp: new Date(msg.timestamp)
      }));
    } catch (error) {
      console.error('Failed to switch session:', error);
      return this.getDefaultMessages();
    }
  }

  /**
   * Delete a specific session
   */
  static deleteSession(sessionId: string): void {
    try {
      const sessions = this.getAllSessions();
      const filteredSessions = sessions.filter(session => session.id !== sessionId);
      
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(filteredSessions));
      console.log(`Session ${sessionId} deleted`);
    } catch (error) {
      console.error('Failed to delete session:', error);
    }
  }

  /**
   * Get storage usage information
   */
  static getStorageInfo(): { used: number; available: number; sessions: number } {
    try {
      const sessions = this.getAllSessions();
      const storageData = localStorage.getItem(this.STORAGE_KEY) || '';
      const used = new Blob([storageData]).size;
      const available = 5 * 1024 * 1024; // Approximate localStorage limit (5MB)
      
      return {
        used,
        available,
        sessions: sessions.length
      };
    } catch (error) {
      console.error('Failed to get storage info:', error);
      return { used: 0, available: 0, sessions: 0 };
    }
  }

  /**
   * Private helper methods
   */
  private static getAllSessions(): ChatSession[] {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (!stored) return [];
      
      const sessions = JSON.parse(stored);
      return Array.isArray(sessions) ? sessions : [];
    } catch (error) {
      console.error('Failed to parse stored sessions:', error);
      return [];
    }
  }

  private static updateOrAddSession(sessions: ChatSession[], newSession: ChatSession): ChatSession[] {
    const existingIndex = sessions.findIndex(session => session.id === newSession.id);
    
    if (existingIndex >= 0) {
      // Update existing session
      sessions[existingIndex] = newSession;
    } else {
      // Add new session
      sessions.push(newSession);
    }

    // Mark all other sessions as inactive
    return sessions.map(session => ({
      ...session,
      isActive: session.id === newSession.id
    }));
  }

  private static isSessionValid(session: ChatSession): boolean {
    const now = new Date();
    const sessionDate = new Date(session.lastUpdated);
    const hoursDiff = (now.getTime() - sessionDate.getTime()) / (1000 * 60 * 60);
    
    return hoursDiff < this.SESSION_EXPIRY_HOURS && session.messages.length > 0;
  }

  private static getCurrentSessionId(): string {
    const sessions = this.getAllSessions();
    const activeSession = sessions.find(session => session.isActive);
    return activeSession?.id || this.generateSessionId();
  }

  private static generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private static getDefaultMessages(): Message[] {
    return [
      {
        id: "welcome_1",
        content: "Hello! I'm your AI test automation assistant powered by specialized QA agents. I can help you generate comprehensive test cases, analyze websites, and create test scenarios. What would you like to test today?",
        role: 'assistant',
        timestamp: new Date()
      }
    ];
  }

  /**
   * Clean up expired sessions
   */
  static cleanupExpiredSessions(): void {
    try {
      const sessions = this.getAllSessions();
      const validSessions = sessions.filter(session => this.isSessionValid(session));
      
      if (validSessions.length !== sessions.length) {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(validSessions));
        console.log(`Cleaned up ${sessions.length - validSessions.length} expired sessions`);
      }
    } catch (error) {
      console.error('Failed to cleanup expired sessions:', error);
    }
  }

  /**
   * Export chat session for backup
   */
  static exportSession(sessionId?: string): string {
    try {
      const sessions = this.getAllSessions();
      const targetSession = sessionId 
        ? sessions.find(s => s.id === sessionId)
        : sessions.find(s => s.isActive);
      
      if (!targetSession) {
        throw new Error('No session found to export');
      }

      return JSON.stringify(targetSession, null, 2);
    } catch (error) {
      console.error('Failed to export session:', error);
      throw error;
    }
  }

  /**
   * Import chat session from backup
   */
  static importSession(sessionData: string): void {
    try {
      const session: ChatSession = JSON.parse(sessionData);
      
      // Validate session structure
      if (!session.id || !Array.isArray(session.messages)) {
        throw new Error('Invalid session data format');
      }

      const sessions = this.getAllSessions();
      const updatedSessions = this.updateOrAddSession(sessions, {
        ...session,
        lastUpdated: new Date(),
        isActive: true
      });

      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(updatedSessions));
      console.log('Session imported successfully');
    } catch (error) {
      console.error('Failed to import session:', error);
      throw error;
    }
  }
}
