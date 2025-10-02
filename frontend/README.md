# AI Test Automation Platform - Frontend

React + TypeScript frontend for the AI Test Automation Platform.

## Features

- **AI Chat Panel**: Interactive chat interface with QA Agent for test case generation
- **Test Case Management**: Comprehensive test case management and execution interface
- **Page Object Model Editor**: Visual editor for POM framework generation
- **Real-time API Integration**: Seamless connection to FastAPI backend
- **Modern UI**: Built with Tailwind CSS and Radix UI components

## Tech Stack

- **React 18** with TypeScript
- **Vite** for fast development and building
- **Tailwind CSS** for styling
- **Radix UI** for accessible components
- **Monaco Editor** for code editing
- **React Query** for API state management
- **React Hook Form** for form handling

## Getting Started

### Prerequisites
- Node.js 16 or higher
- npm or yarn

### Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   Create `.env.development` file:
   ```env
   VITE_API_BASE_URL=http://localhost:8000
   ```

3. **Start development server:**
   ```bash
   npm run dev
   ```

4. **Start with backend (recommended):**
   ```bash
   npm run dev:api
   ```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run dev:api` - Start frontend and backend together

## Project Structure

```
src/
├── components/          # React components
│   ├── ui/             # Reusable UI components
│   ├── AIChatPanel.tsx # Chat interface with QA Agent
│   ├── TestCaseSection.tsx # Test case management
│   └── PageObjectModelEditor.tsx # POM framework editor
├── services/           # API services
│   └── api.ts         # API client and utilities
├── hooks/             # Custom React hooks
├── pages/             # Page components
└── lib/               # Utility functions
```

## Component Architecture

### AIChatPanel
- **Purpose**: Interface for QA Agent interaction
- **API Connection**: `/api/chat` endpoint
- **Features**: 
  - Real-time chat with AI
  - Test case generation from conversations
  - Connection status indicator
  - Error handling and retry logic

### TestCaseSection
- **Purpose**: Test case management and execution
- **API Connection**: `/api/test-cases/execute` endpoint
- **Features**:
  - Test case filtering and search
  - Bulk test execution
  - Real-time execution status
  - Results visualization

### PageObjectModelEditor
- **Purpose**: POM framework generation and editing
- **API Connection**: `/api/pom/generate` endpoint
- **Features**:
  - Requirements-based generation
  - File explorer for generated code
  - Code editor with syntax highlighting
  - Download functionality

## API Integration

The frontend uses a centralized API service (`src/services/api.ts`) that provides:

- **Type-safe API calls** with TypeScript interfaces
- **Error handling** with user-friendly messages
- **Utility functions** for data parsing and formatting
- **Connection status** monitoring

### Example API Usage

```typescript
import { apiClient } from '@/services/api';

// Generate test cases
const response = await apiClient.chatWithAI({
  message: "Generate test cases for login functionality",
  agent_type: "qa"
});

// Execute test cases
const execution = await apiClient.executeTestCases({
  testCaseIds: ["tc1", "tc2"],
  testCases: testCaseData
});

// Generate POM framework
const framework = await apiClient.generatePOMFramework({
  requirements: "E-commerce website testing",
  projectName: "ecommerce-tests"
});
```

## Styling and Theming

The project uses a custom design system built on Tailwind CSS:

- **CSS Variables** for theme colors
- **Custom gradients** and animations
- **Responsive design** patterns
- **Dark/light mode** support (configurable)

### Key Design Elements

- **Gradient backgrounds** for visual appeal
- **Glow effects** for interactive elements
- **Consistent spacing** and typography
- **Accessible color contrasts**

## State Management

- **React useState** for local component state
- **Custom hooks** for shared logic
- **API state** managed through the service layer
- **Toast notifications** for user feedback

## Error Handling

Comprehensive error handling includes:

- **API connection errors** with retry suggestions
- **Validation errors** with clear messaging
- **Network timeouts** with user guidance
- **Graceful degradation** when backend is unavailable

## Development Guidelines

### Code Style
- Use TypeScript for all new code
- Follow React best practices
- Use functional components with hooks
- Implement proper error boundaries

### Component Guidelines
- Keep components focused and single-purpose
- Use TypeScript interfaces for props
- Implement proper loading and error states
- Follow accessibility best practices

### API Integration
- Use the centralized API service
- Implement proper error handling
- Show loading states for async operations
- Provide user feedback for all actions

## Building for Production

1. **Build the application:**
   ```bash
   npm run build
   ```

2. **Preview the build:**
   ```bash
   npm run preview
   ```

3. **Deploy:**
   The `dist/` folder contains the production build ready for deployment.

## Environment Configuration

### Development
```env
VITE_API_BASE_URL=http://localhost:8000
```

### Production
```env
VITE_API_BASE_URL=https://your-api-domain.com
```

## Troubleshooting

### Common Issues

1. **API Connection Failed**
   - Check if backend is running on correct port
   - Verify VITE_API_BASE_URL is set correctly
   - Check browser console for CORS errors

2. **Build Errors**
   - Clear node_modules and reinstall: `rm -rf node_modules && npm install`
   - Check TypeScript errors: `npm run lint`
   - Verify all dependencies are compatible

3. **Development Server Issues**
   - Check port availability (default: 5173)
   - Clear Vite cache: `rm -rf node_modules/.vite`
   - Restart development server

## Contributing

1. Follow the existing code style and patterns
2. Add TypeScript types for all new interfaces
3. Test API integrations thoroughly
4. Update documentation for new features
5. Ensure responsive design works on all screen sizes

## Performance Considerations

- **Code splitting** with React.lazy for large components
- **Memoization** for expensive calculations
- **Debounced inputs** for search and filters
- **Optimized re-renders** with proper dependency arrays