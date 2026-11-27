# Project Structure

## Directory Overview

```
Qkrishi/
├── backend/                    # Python FastAPI Backend
│   ├── alembic/               # Database migrations
│   │   ├── versions/          # Migration files
│   │   ├── env.py            # Migration environment
│   │   └── script.py.mako    # Migration template
│   ├── app/                   # Main application
│   │   ├── api/              # REST API endpoints
│   │   │   ├── __init__.py   # API router
│   │   │   ├── health.py     # Health check endpoints
│   │   │   ├── problems.py   # Problem management API
│   │   │   └── circuits.py   # Circuit simulation API
│   │   ├── core/             # Core configuration
│   │   │   ├── __init__.py
│   │   │   └── config.py     # Settings and environment
│   │   ├── db/               # Database setup
│   │   │   ├── __init__.py
│   │   │   └── database.py   # SQLAlchemy engine & session
│   │   ├── models/           # Database models (ORM)
│   │   │   ├── __init__.py
│   │   │   ├── problem.py    # Problem, Category, Hint models
│   │   │   ├── user.py       # User model
│   │   │   └── student.py    # Attempts, Progress, Bookmarks
│   │   ├── schemas/          # Pydantic schemas (validation)
│   │   │   ├── __init__.py
│   │   │   ├── problem.py    # Problem schemas
│   │   │   └── circuit.py    # Circuit, Simulation schemas
│   │   ├── services/         # Business logic
│   │   │   ├── __init__.py
│   │   │   ├── quantum_service.py      # Qiskit integration
│   │   │   └── verification_service.py # Result verification
│   │   ├── scripts/          # Utility scripts
│   │   │   └── seed_problems.py  # 100-problem seeder
│   │   ├── __init__.py
│   │   └── main.py           # FastAPI application entry
│   ├── .env.example          # Environment template
│   ├── alembic.ini           # Alembic configuration
│   ├── Dockerfile            # Backend container
│   └── requirements.txt      # Python dependencies
│
├── frontend/                  # React TypeScript Frontend
│   ├── src/                  # Source code
│   │   ├── components/       # Reusable React components
│   │   │   ├── circuit/     # Circuit editor components
│   │   │   │   └── CircuitEditor.tsx
│   │   │   ├── layout/      # Layout components
│   │   │   │   └── Layout.tsx
│   │   │   ├── simulation/  # Simulation components
│   │   │   │   └── SimulationPanel.tsx
│   │   │   ├── verification/ # Verification components
│   │   │   │   └── VerificationPanel.tsx
│   │   │   └── workspace/   # Workspace components
│   │   │       └── MathematicalWorkspace.tsx
│   │   ├── pages/           # Page components
│   │   │   ├── Dashboard.tsx        # Home page
│   │   │   ├── ProblemCatalogue.tsx # Problem list
│   │   │   └── ProblemWorkspace.tsx # Problem learning interface
│   │   ├── services/        # API client
│   │   │   └── api.ts       # Axios-based API service
│   │   ├── stores/          # State management (Zustand)
│   │   │   └── circuitStore.ts
│   │   ├── types/           # TypeScript types
│   │   │   └── index.ts
│   │   ├── App.tsx          # Root component
│   │   ├── main.tsx         # Application entry
│   │   └── index.css        # Global styles
│   ├── index.html           # HTML template
│   ├── package.json         # Node dependencies
│   ├── tsconfig.json        # TypeScript config
│   ├── vite.config.ts       # Vite build config
│   ├── tailwind.config.js   # Tailwind CSS config
│   ├── postcss.config.js    # PostCSS config
│   └── Dockerfile           # Frontend container
│
├── docs/                     # Documentation (optional)
│
├── .gitignore               # Git ignore rules
├── docker-compose.yml       # Docker orchestration
├── start.ps1                # Quick start script
│
├── README.md                # Project overview
├── SETUP.md                 # Setup instructions
├── DEMO_SCRIPT.md           # Demo presentation guide
├── TECHNICAL_SUMMARY.md     # Architecture details
├── PROJECT_STATUS.md        # Current status
├── QUICK_REFERENCE.md       # Command reference
├── VALIDATION_CHECKLIST.md  # QA checklist
└── PROJECT_STRUCTURE.md     # This file
```

## Key Files Explained

### Backend Core Files

#### `backend/app/main.py`
- FastAPI application instance
- CORS middleware configuration
- API router registration
- Main entry point

#### `backend/app/core/config.py`
- Environment variable management
- Database URL configuration
- API settings (CORS, pagination, etc.)
- Quantum simulation defaults

#### `backend/app/db/database.py`
- SQLAlchemy engine creation
- Session management
- Database connection pooling
- `get_db()` dependency

### Backend Models

#### `backend/app/models/problem.py`
- **Problem**: Main problem table (100 records)
  - Identity, classification, learning design
  - Physical setup, mathematical model
  - Analytical pathway, circuit guidance
  - Expected results, assessment, solution
- **Category**: 10 topic families (A-J)
- **Hint**: Progressive hints (5 levels per problem)

#### `backend/app/models/user.py`
- **User**: Student/instructor accounts
- Role-based access (student, instructor, admin, content_author)

#### `backend/app/models/student.py`
- **StudentAttempt**: Circuit submissions and results
- **StudentProgress**: Problem completion tracking
- **Bookmark**: Saved problems

### Backend Services

#### `backend/app/services/quantum_service.py`
- **Purpose**: Execute quantum circuits using Qiskit Aer
- **Key Methods**:
  - `build_qiskit_circuit()`: Convert JSON → QuantumCircuit
  - `execute_circuit()`: Run simulation on Aer
  - `validate_circuit()`: Check circuit validity
- **Simulators**: Shot-based and statevector

#### `backend/app/services/verification_service.py`
- **Purpose**: Compare simulation vs analytical results
- **Key Methods**:
  - `verify_results()`: Main verification logic
  - `_verify_two_site_hopping()`: E01-specific logic
  - `_verify_generic()`: General verification
- **Features**: Tolerance checking, common mistake detection

### Backend API Endpoints

#### `backend/app/api/problems.py`
- `GET /api/problems/`: List problems with filters
- `GET /api/problems/{id}`: Get problem details
- `GET /api/problems/{id}/hints`: Get hints
- `GET /api/problems/categories/`: List categories
- `POST /api/problems/`: Create problem (admin)
- `PUT /api/problems/{id}`: Update problem (admin)

#### `backend/app/api/circuits.py`
- `POST /api/circuits/validate`: Validate circuit structure
- `POST /api/circuits/simulate`: Execute on Qiskit Aer
- `POST /api/circuits/verify`: Verify against analytical

#### `backend/app/api/health.py`
- `GET /api/health/db`: Database connectivity
- `GET /api/health/quantum`: Qiskit availability

### Frontend Core Files

#### `frontend/src/App.tsx`
- React Router configuration
- Route definitions
- Layout wrapper

#### `frontend/src/main.tsx`
- Application entry point
- React.StrictMode wrapper
- Root component mounting

#### `frontend/src/index.css`
- Tailwind CSS imports
- Custom component classes
- Quantum-themed styling
- Animation utilities

### Frontend Pages

#### `frontend/src/pages/Dashboard.tsx`
- **Purpose**: Landing page
- **Features**:
  - Hero section
  - Statistics cards
  - Feature highlights
  - Category grid
  - Call-to-action

#### `frontend/src/pages/ProblemCatalogue.tsx`
- **Purpose**: Browse all 100 problems
- **Features**:
  - Search bar
  - Category filter
  - Difficulty filter
  - Tag filter
  - Pagination
  - Problem cards

#### `frontend/src/pages/ProblemWorkspace.tsx`
- **Purpose**: Complete learning interface
- **Features**:
  - 6-tab navigation
  - Understand: Problem statement
  - Derive: Progressive hints
  - Circuit: Interactive editor
  - Simulate: Qiskit execution
  - Verify: Result comparison
  - Solution: Complete answer

### Frontend Components

#### `frontend/src/components/circuit/CircuitEditor.tsx`
- **Purpose**: Build quantum circuits
- **Features**:
  - Gate palette (H, X, Y, Z, RX, RY, RZ, CX)
  - Drag-and-drop (simulated with click-to-add)
  - Parameter editing (rotation angles)
  - Circuit visualization
  - Gate sequence list
  - Undo/reset

#### `frontend/src/components/simulation/SimulationPanel.tsx`
- **Purpose**: Execute circuits on Qiskit
- **Features**:
  - Shot count configuration
  - Statevector/shot-based toggle
  - Execute button with loading state
  - Measurement histogram (Recharts)
  - Result statistics
  - QASM code viewer

#### `frontend/src/components/verification/VerificationPanel.tsx`
- **Purpose**: Compare results with theory
- **Features**:
  - Physical parameter configuration
  - Verification score display
  - Feedback messages
  - Comparison table (analytical vs simulated)
  - Common mistake detection

#### `frontend/src/components/workspace/MathematicalWorkspace.tsx`
- **Purpose**: Render LaTeX mathematics
- **Features**:
  - KaTeX integration
  - Display mode support
  - Error handling

### Frontend Services

#### `frontend/src/services/api.ts`
- **Purpose**: Backend API client
- **Features**:
  - Axios-based HTTP client
  - Typed API methods
  - Problem management
  - Circuit operations
  - Error handling

### Frontend State Management

#### `frontend/src/stores/circuitStore.ts`
- **Purpose**: Global circuit state (Zustand)
- **State**:
  - Current circuit
  - Simulation results
  - Verification results
  - Loading states
- **Actions**:
  - Initialize/clear circuit
  - Add/remove/update gates
  - Set results

### Frontend Types

#### `frontend/src/types/index.ts`
- **Purpose**: TypeScript type definitions
- **Types**:
  - Problem, ProblemDetails
  - Category, Hint
  - Circuit, Gate
  - SimulationResult
  - VerificationResult

### Database Seed Script

#### `backend/app/scripts/seed_problems.py`
- **Purpose**: Initialize database with 100 problems
- **Features**:
  - Create 10 categories (A-J)
  - Create complete E01 problem
  - Scaffold 99 remaining problems
  - Add progressive hints
  - Set publication status

### Configuration Files

#### `docker-compose.yml`
- **Purpose**: Orchestrate all services
- **Services**:
  - postgres: Database
  - backend: Python API
  - frontend: React app
- **Networks**: Internal communication
- **Volumes**: Data persistence

#### `backend/requirements.txt`
- Python dependencies
- Key packages: fastapi, qiskit, qiskit-aer, sqlalchemy, pydantic

#### `frontend/package.json`
- Node.js dependencies
- Key packages: react, typescript, tailwindcss, katex, recharts, zustand

#### `backend/alembic.ini`
- Alembic migration configuration
- Database URL
- Migration script location

## Data Flow

### Problem Loading Flow
```
User clicks problem
  → Frontend: ProblemWorkspace component
  → API call: GET /api/problems/E01
  → Backend: problems.py endpoint
  → Database: Query problems table
  → Return: Problem with hints
  → Frontend: Render tabs with content
```

### Circuit Simulation Flow
```
User builds circuit
  → Frontend: CircuitEditor adds gates
  → Zustand store: Updates circuit state
User clicks simulate
  → Frontend: SimulationPanel
  → API call: POST /api/circuits/simulate
  → Backend: circuits.py endpoint
  → Service: quantum_service.py
  → Qiskit: Build QuantumCircuit
  → Qiskit Aer: Execute simulation
  → Return: Measurement counts, probabilities
  → Frontend: Render histogram
```

### Verification Flow
```
User clicks verify
  → Frontend: VerificationPanel
  → API call: POST /api/circuits/verify
  → Backend: circuits.py endpoint
  → Service: verification_service.py
  → Calculate: Analytical solution
  → Compare: Simulated vs analytical
  → Return: Correctness, score, feedback
  → Frontend: Render results
```

## Development Workflow

### Adding a New Backend Endpoint

1. Define route in `backend/app/api/*.py`
2. Create Pydantic schemas in `backend/app/schemas/*.py`
3. Implement logic in `backend/app/services/*.py` (optional)
4. Update database models if needed
5. Test via Swagger UI

### Adding a New Frontend Component

1. Create component in `frontend/src/components/*/ComponentName.tsx`
2. Define types in `frontend/src/types/index.ts`
3. Import and use in page/parent component
4. Style with Tailwind classes
5. Test in browser

### Adding a New Problem

1. Prepare content (following E01 structure)
2. Add to `backend/app/scripts/seed_problems.py`
3. Run: `docker-compose exec backend python -m app.scripts.seed_problems`
4. Or use API: `POST /api/problems/`
5. Test in UI

## Important Conventions

### Code Style
- **Backend**: PEP 8 (Python), snake_case
- **Frontend**: ESLint, camelCase for JS, PascalCase for components
- **Database**: snake_case table and column names

### Naming
- **Models**: Singular nouns (Problem, User, Hint)
- **Tables**: Plural nouns (problems, users, hints)
- **Components**: PascalCase (CircuitEditor, SimulationPanel)
- **API endpoints**: kebab-case in URLs

### File Organization
- **One model per file**: problem.py, user.py
- **Grouped by feature**: circuit/, simulation/, verification/
- **Shared types**: types/index.ts
- **Configuration**: core/config.py

## Security Notes

### Sensitive Files (Not in Git)
- `backend/.env` - Database credentials
- `frontend/.env.local` - API keys
- `*.log` - Log files
- `venv/`, `node_modules/` - Dependencies

### Environment Variables
- Development: Set in `docker-compose.yml`
- Production: Set via deployment platform
- Never commit secrets to git

## Performance Considerations

### Backend
- Database connection pooling (10 connections)
- API pagination (20 items default)
- Qiskit simulation limits (max 10 qubits, 100k shots)

### Frontend
- Lazy loading for pages (React.lazy)
- Memoization for expensive calculations
- Debounced search inputs
- Virtualized lists for large catalogues (future)

---

**This structure supports**:
- ✅ Separation of concerns
- ✅ Scalability to 100+ problems
- ✅ Easy testing and maintenance
- ✅ Clear development workflow
- ✅ Professional code organization
