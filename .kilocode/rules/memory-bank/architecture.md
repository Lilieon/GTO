# System Architecture

## High-Level Architecture

```mermaid
graph TB
    subgraph "Client Layer"
        A[Angular PWA]
        B[Service Worker]
        C[Local Storage]
    end
    
    subgraph "API Layer"
        D[Hono REST API]
        E[Authentication]
        F[CalDAV Integration]
    end
    
    subgraph "Data Layer"
        G[Deno KV Database]
        H[Markdown Files]
        I[Cloud Storage]
    end
    
    A --> D
    B --> C
    D --> E
    D --> F
    D --> G
    D --> H
    F --> I
```

## Source Code Paths

### Frontend (Angular)
- `client/angular/src/app/` - Main application code
- `client/angular/src/app/services/` - API services
- `client/angular/src/app/components/` - UI components (to be created)
- `client/angular/public/` - Static assets and PWA manifest

### Backend (Deno)
- `server/main.ts` - Main server entry point
- `server/routes/` - API route handlers (to be created)
- `server/services/` - Business logic services (to be created)
- `server/middleware/` - Custom middleware (to be created)

### Shared
- `shared/models.ts` - TypeScript interfaces shared between frontend and backend

## Key Technical Decisions

1. **Monorepo Structure**: Shared TypeScript models ensure type safety across frontend/backend
2. **PWA First**: Service workers for offline functionality and installability
3. **CalDAV Integration**: Standard protocol for calendar/task synchronization
4. **Deno KV**: Native key-value store for simplicity and performance
5. **Markdown Storage**: Human-readable note storage with version control friendly format
6. **Mobile first for frontend**: Use mobile-first approach for angular frontend

## Design Patterns in Use

1. **Repository Pattern**: For data access abstraction (planned)
2. **Service Layer Pattern**: Business logic separation in backend
3. **Observer Pattern**: For real-time sync notifications (planned)
4. **Factory Pattern**: For creating different sync provider instances (planned)

## Component Relationships

### Frontend Components (Planned)
- `NotesComponent` - Manages note display and editing
- `TasksComponent` - Manages task lists and completion
- `CalendarComponent` - Displays calendar integration
- `SyncComponent` - Manages synchronization settings

### Backend Services (Planned)
- `NotesService` - Handles note CRUD operations
- `TasksService` - Manages task operations and CalDAV sync
- `CalendarService` - Handles calendar integration
- `SyncService` - Manages synchronization with cloud providers

## Critical Implementation Paths

1. **Note Creation Flow**:
   - Frontend: NoteComponent → ApiService → HTTP POST
   - Backend: API Route → NotesService → Deno KV + Markdown File

2. **Task Synchronization Flow**:
   - Frontend: TasksComponent → ApiService → HTTP POST/PUT
   - Backend: API Route → TasksService → CalDAV Client → Cloud Provider

3. **Offline Sync Flow**:
   - Service Worker intercepts API calls
   - Stores in IndexedDB when offline
   - Syncs with backend when connection restored