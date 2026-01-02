# Notes Component Implementation Plan

## Overview
Creating a notes component for the Angular PWA with date navigation and markdown editing capabilities using ngx-markdown-editor.

## Component Architecture

```mermaid
graph TB
    subgraph "Notes Feature Module"
        A[NoteEditorComponent] --> B[NotesService]
        A --> C[ngx-markdown-editor]
        A --> D[Date Navigation]
        A --> E[Auto-save Logic]
        
        B --> F[HTTP Client]
        B --> G[Backend API]
        
        D --> H[Previous Day]
        D --> I[Next Day]
        D --> J[Current Date Display]
        
        E --> K[Debounce Logic]
        E --> L[Save Indicator]
    end
    
    subgraph "App Structure"
        M[App Router] --> A
        N[App Module] --> O[HTTP Module]
        N --> P[Markdown Editor Module]
    end
```

## Implementation Details

### 1. Component Structure
- **Location**: `client/angular/src/app/features/notes/components/note-editor/`
- **Files**:
  - `note-editor.component.ts` - Component logic with Angular Signals
  - `note-editor.component.html` - Template with date navigation and editor
  - `note-editor.component.scss` - Mobile-first responsive styles
  - `note-editor.component.spec.ts` - Unit tests

### 2. Key Features

#### Date Navigation
- Display current date at top of component
- Left/right arrows to navigate between days
- Format: "Monday, January 1, 2024"
- Mobile-optimized touch targets

#### Markdown Editor
- Full-screen capable editor using ngx-markdown-editor
- Toolbar with common markdown formatting options
- Live preview mode
- Fullscreen editing mode

#### Auto-save with Debouncing
- Save content 500ms after user stops typing
- Show save indicator (saving/saved/error)
- Handle offline scenarios with local storage
- Sync when connection restored

### 3. Technical Implementation

#### Angular Signals Usage
```typescript
// Reactive state management
currentDate = signal<Date>(new Date());
noteContent = signal<string>('');
isSaving = signal<boolean>(false);
saveStatus = signal<'idle' | 'saving' | 'saved' | 'error'>('idle');
```

#### Auto-save Logic
```typescript
// Debounced save using RxJS
private saveNote$ = new Subject<string>();
private saveSubscription = this.saveNote$.pipe(
  debounceTime(500),
  distinctUntilChanged(),
  switchMap(content => this.notesService.createOrUpdateNote(this.formatDate(this.currentDate()), { content }))
).subscribe({
  next: () => this.saveStatus.set('saved'),
  error: () => this.saveStatus.set('error')
});
```

### 4. Mobile-First Design
- Responsive layout using CSS Grid/Flexbox
- Touch-friendly navigation buttons (min 44px)
- Optimized editor for mobile keyboards
- Swipe gestures for date navigation (future enhancement)

### 5. Error Handling & Loading States
- Loading spinner while fetching notes
- Error messages for failed saves
- Offline indicator
- Retry mechanism for failed operations

### 6. Integration Points
- Uses existing `NotesService` from `client/angular/src/app/features/notes/services/notes.ts`
- Follows established API patterns
- Integrates with app routing system

## Dependencies to Add
1. `ngx-markdown-editor` - Markdown editor component
2. `@angular/common/http` - For API calls (if not already imported)

## File Structure After Implementation
```
client/angular/src/app/features/notes/
├── components/
│   └── note-editor/
│       ├── note-editor.component.ts
│       ├── note-editor.component.html
│       ├── note-editor.component.scss
│       └── note-editor.component.spec.ts
├── services/
│   └── notes.ts (existing)
└── models/
    └── (if needed)
```

## Testing Strategy
1. Unit tests for component logic
2. Mock NotesService for isolated testing
3. Test auto-save debouncing behavior
4. Test date navigation functionality
5. Test error handling scenarios

## Future Enhancements
1. Swipe gestures for date navigation
2. Markdown syntax highlighting
3. Image upload support
4. Note search functionality
5. Note templates
6. Export options (PDF, HTML)