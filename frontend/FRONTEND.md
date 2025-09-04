# Frontend Tests Integration Documentation

This document details the implementation of the Tests management feature in the frontend application.

## Overview

The Tests page provides a complete CRUD (Create, Read, Update, Delete) interface for managing test records, following the same architectural patterns as the existing Items management system.

## Files Added/Modified

### Navigation
- **Modified**: `src/components/Common/SidebarItems.tsx`
  - Added "Test" menu item with FiTool icon
  - Route: `/test`
  - Position: Between "Items" and "User Settings"

### Routes
- **Modified**: `src/routes/_layout/test.tsx`
  - Converted from simple test page to full Tests management interface
  - Added pagination, table display, and CRUD operations
  - Follows TanStack Router file-based routing pattern

### Components Created
- **`src/components/Tests/AddTest.tsx`**
  - Dialog-based form for creating new tests
  - Fields: name (required), description, status
  - Uses React Hook Form for validation
  - Integrates with TanStack Query for API calls

- **`src/components/Tests/EditTest.tsx`**
  - Dialog-based form for editing existing tests
  - Pre-populated with current test data
  - Same field structure as AddTest
  - Only saves when changes are detected (isDirty)

- **`src/components/Tests/DeleteTest.tsx`**
  - Confirmation dialog for test deletion
  - Shows test name in confirmation message
  - Irreversible action warning

### API Integration
- **Generated Client**: Updated with Test models and TestsService
  - `TestCreate`, `TestUpdate`, `TestPublic`, `TestsPublic` types
  - `TestsService` with CRUD methods
  - Auto-generated from backend OpenAPI spec

## Backend API Integration

### Test Model Structure
```typescript
interface TestPublic {
  id: string;           // UUID
  name: string;         // max 255 chars
  description?: string; // max 600 chars, optional
  status: string;       // max 50 chars, default "active"
}

interface TestCreate {
  name: string;
  description?: string;
  status?: string;
}

interface TestUpdate {
  name?: string;
  description?: string;
  status?: string;
}
```

### API Endpoints
- `GET /api/v1/tests/` - List tests with pagination
- `POST /api/v1/tests/` - Create new test
- `GET /api/v1/tests/{id}` - Get single test
- `PUT /api/v1/tests/{id}` - Update test
- `DELETE /api/v1/tests/{id}` - Delete test

## UI/UX Features

### Tests Table
- **Columns**: ID, Name, Description, Status, Actions
- **Pagination**: 5 items per page with navigation controls
- **Loading States**: Shows skeleton loading during API calls
- **Empty State**: Helpful message when no tests exist
- **Responsive**: Adapts to mobile and desktop screens

### Form Validation
- **Name**: Required field with error display
- **Description**: Optional field
- **Status**: Text input (defaults to "active")
- **Real-time validation**: Uses React Hook Form's onBlur mode

### User Experience
- **Success Toasts**: Confirmation for create/update/delete actions
- **Error Handling**: Automatic error display via handleError utility
- **Optimistic Updates**: UI updates immediately, reverts on error
- **Query Invalidation**: Refreshes data after mutations

## Technical Architecture

### State Management
- **TanStack Query**: Server state management and caching
- **React Hook Form**: Form state and validation
- **Query Keys**: `["tests", { page }]` for pagination
- **Cache Invalidation**: All mutations invalidate tests queries

### Component Patterns
- **Dialog Components**: Consistent modal patterns across CRUD operations
- **Form Components**: Reusable Field components with error handling
- **Table Components**: Chakra UI Table with consistent styling
- **Icon Usage**: Feather icons (FiTool, FiEdit2, FiTrash2, FiPlus)

### Error Handling
- **API Errors**: Handled by `handleError` utility function
- **Form Validation**: Real-time validation with error messages
- **Network Errors**: Automatic retry and error display
- **Loading States**: Prevent duplicate submissions during API calls

## Development Workflow

### Adding New Features
1. Update backend models if needed
2. Regenerate API client: `npm run generate-client`
3. Create/modify components following existing patterns
4. Add routing and navigation as needed
5. Test CRUD operations thoroughly

### Code Quality
- **TypeScript**: Full type safety with generated API types
- **Linting**: Follows project linting rules (Biome)
- **Component Structure**: Consistent with existing patterns
- **Import Organization**: Grouped and sorted imports

## Usage Instructions

### Accessing Tests Page
1. Log in to the application
2. Navigate to sidebar menu
3. Click "Test" menu item (tool icon)
4. Access full Tests management interface

### Managing Tests
- **Create**: Click "Add Test" button, fill form, save
- **Edit**: Click edit icon in Actions column, modify fields, save
- **Delete**: Click delete icon, confirm in dialog
- **Browse**: Use pagination controls for large datasets

## Future Enhancements

### Potential Improvements
- **Bulk Operations**: Select multiple tests for batch actions
- **Filtering/Search**: Add search functionality for large datasets
- **Status Dropdown**: Convert status to dropdown with predefined options
- **Test Categories**: Add categorization system
- **Import/Export**: CSV import/export functionality

### Performance Optimizations
- **Virtual Scrolling**: For very large datasets
- **Debounced Search**: Real-time search with performance optimization
- **Infinite Scrolling**: Alternative to pagination
- **Cached Images**: If tests include image attachments

## Related Files

### Core Dependencies
- `src/client/` - Auto-generated API client
- `src/hooks/useCustomToast.ts` - Toast notifications
- `src/utils.ts` - Error handling utilities
- `src/components/ui/` - Reusable UI components

### Similar Patterns
- `src/components/Items/` - Reference implementation for CRUD patterns
- `src/routes/_layout/items.tsx` - Similar table and pagination patterns
- `src/components/Admin/` - Similar form and dialog patterns

## Conclusion

The Tests page integration successfully provides a complete management interface following established patterns in the codebase. The implementation ensures consistency with existing features while providing full CRUD functionality for test record management.