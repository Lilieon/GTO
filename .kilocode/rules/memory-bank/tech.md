# Technology Stack and Development Setup

## Technologies Used

### Frontend
- **Angular 20.3.0**: Modern web framework with standalone components
- **TypeScript 5.9.2**: Type-safe JavaScript superset
- **SCSS**: CSS preprocessor for styling
- **Angular Service Worker**: PWA functionality for offline support
- **RxJS**: Reactive programming library for async operations

### Backend
- **Deno**: Modern ypeScript runtime with security focus
- **Hono**: Lightweight web framework for HTTP routing and middleware
- **Deno KV**: Native key-value database for data persistence

### Development Tools
- **Jest**: Testing framework for both frontend and backend
- **ESLint**: Code linting (configured in Deno)

## Development Setup

### Project Structure
```
/workspace/gto/
├── client/angular/          # Angular frontend application
│   ├── src/
│   │   ├── app/            # Main application code
│   │   │   ├── services/   # API services
│   │   │   └── components/ # UI components (to be created)
│   │   └── ...
│   ├── package.json        # Frontend dependencies
│   └── angular.json        # Angular configuration
├── server/                 # Deno backend application
│   ├── main.ts            # Server entry point
│   └── (routes/services)  # To be created
├── shared/                # Shared TypeScript interfaces
│   └── models.ts          # Data models
├── deno.json             # Deno configuration and scripts
└── .kilocode/            # Project documentation and rules
```

### Development Scripts

#### Backend (Deno)
```bash
# Start development server with hot reload
deno task dev:server

# Run backend tests
deno task test:server

# Start production server
deno task start
```

#### Frontend (Angular)
```bash
# Start Angular development server
deno task dev:client
# or
cd client/angular && npm start

# Run frontend tests
deno task test:client
# or
cd client/angular && npm test

# Build for production
deno task build:client
# or
cd client/angular && npm run build
```

## Technical Constraints

### Compatibility
- Modern browsers required for PWA functionality
- Deno runtime compatibility for server deployment
- TypeScript ensures type safety across the stack

## Dependencies

### Frontend Dependencies
- `@angular/*`: Angular framework packages
- `rxjs`: Reactive programming
- `tslib`: TypeScript runtime library

### Frontend DevDependencies
- `@angular/cli`: Angular command-line tools
- `@angular/build`: Angular build system
- `jest`: Testing framework
- `@types/jest`: TypeScript definitions for Jest

### Backend Dependencies
- `@hono/hono`: Web framework
- `@std/assert`: Testing utilities (via JSR)

## Tool Usage Patterns

### Code Organization
- Shared TypeScript models in `/shared/` directory
- Feature-based organization in both frontend and backend
- Consistent naming conventions across the codebase

### Testing Strategy
- Unit tests for all services and components
- Integration tests for API endpoints
- E2E tests (to be implemented)

### Development Workflow
1. Start both development servers concurrently
2. Shared TypeScript models ensure type safety
3. Hot reload for rapid development

### Deployment Considerations
- Frontend: Static files can be served by nginx web server
- Backend: Deno deploy or any Deno-compatible hosting
- Database: Deno KV

### Angular best practice to use
- Use latest Angular Signals fonctionnality when it's better
- Use @if, @for and @switch instead of old directive *ngIf, *ngFor and *ngSwitch