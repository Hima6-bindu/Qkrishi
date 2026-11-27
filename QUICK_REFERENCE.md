# Quick Reference Guide

## 🚀 Starting the Platform

### Quick Start (Recommended)
```powershell
.\start.ps1
```

### Manual Start
```powershell
docker-compose up -d
docker-compose exec backend alembic upgrade head
docker-compose exec backend python -m app.scripts.seed_problems
```

## 🔗 Access URLs

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs
- **Database**: localhost:5432 (user: qkrishi, db: qkrishi_db)

## 🛠️ Common Commands

### Docker

```powershell
# Start services
docker-compose up -d

# Stop services
docker-compose down

# View logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f backend
docker-compose logs -f frontend

# Restart a service
docker-compose restart backend

# Rebuild after code changes
docker-compose up -d --build

# Remove everything (clean slate)
docker-compose down -v
```

### Database

```powershell
# Access PostgreSQL
docker-compose exec postgres psql -U qkrishi -d qkrishi_db

# Run migrations
docker-compose exec backend alembic upgrade head

# Rollback migration
docker-compose exec backend alembic downgrade -1

# Create new migration
docker-compose exec backend alembic revision --autogenerate -m "description"

# Seed problems
docker-compose exec backend python -m app.scripts.seed_problems

# Reset database (careful!)
docker-compose down -v
docker-compose up -d
# Wait 10 seconds
docker-compose exec backend alembic upgrade head
docker-compose exec backend python -m app.scripts.seed_problems
```

### Backend (Local Development)

```powershell
cd backend

# Activate virtual environment
.\venv\Scripts\activate  # Windows
source venv/bin/activate  # Linux/Mac

# Install dependencies
pip install -r requirements.txt

# Run server
uvicorn app.main:app --reload

# Run tests (when implemented)
pytest

# Check Qiskit
python -c "from qiskit import QuantumCircuit; from qiskit_aer import Aer; print('OK')"
```

### Frontend (Local Development)

```powershell
cd frontend

# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 🧪 Testing the Platform

### Quick Health Check

```powershell
# Backend health
curl http://localhost:8000/health

# Database health
curl http://localhost:8000/api/health/db

# Quantum engine health
curl http://localhost:8000/api/health/quantum
```

### API Testing

```powershell
# List all problems
curl http://localhost:8000/api/problems/

# Get specific problem
curl http://localhost:8000/api/problems/E01

# List categories
curl http://localhost:8000/api/problems/categories/

# Get hints
curl http://localhost:8000/api/problems/E01/hints
```

### Frontend Testing

1. Open http://localhost:5173
2. Click "Problems" → Should see 100 problems
3. Search for "hopping" → Should find E01
4. Click "E01 - Two-Site Quantum Hopping"
5. Navigate through tabs: Understand → Derive → Circuit → Simulate → Verify → Solution
6. Build circuit: Add RX(-2.0) gate
7. Simulate with 1024 shots
8. Verify results

## 📊 Key API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/problems/` | List problems with filters |
| GET | `/api/problems/{id}` | Get problem details |
| GET | `/api/problems/{id}/hints` | Get problem hints |
| GET | `/api/problems/categories/` | List categories |
| POST | `/api/circuits/validate` | Validate circuit |
| POST | `/api/circuits/simulate` | Run Qiskit simulation |
| POST | `/api/circuits/verify` | Verify against analytical |
| GET | `/health` | Health check |

## 🔧 Troubleshooting

### "Cannot connect to backend"
```powershell
# Check backend is running
docker-compose ps

# Check backend logs
docker-compose logs backend

# Restart backend
docker-compose restart backend
```

### "Database connection error"
```powershell
# Check database is running
docker-compose ps postgres

# Check database logs
docker-compose logs postgres

# Reset database
docker-compose restart postgres
```

### "Qiskit simulation failed"
```powershell
# Check Qiskit installation
docker-compose exec backend python -c "from qiskit_aer import Aer; print(Aer.backends())"

# Check backend logs
docker-compose logs backend
```

### "Frontend not loading"
```powershell
# Check frontend is running
docker-compose ps frontend

# Check frontend logs
docker-compose logs frontend

# Rebuild frontend
docker-compose up -d --build frontend
```

### "Port already in use"
```powershell
# Find process using port
netstat -ano | findstr :5173
netstat -ano | findstr :8000
netstat -ano | findstr :5432

# Stop conflicting service or change ports in docker-compose.yml
```

## 📝 Development Workflow

### Adding a New Problem

1. **Prepare content** (following E01 template)
2. **Add to database**:
   ```python
   # Method 1: Via seed script
   # Edit backend/app/scripts/seed_problems.py
   
   # Method 2: Via API
   curl -X POST http://localhost:8000/api/problems/ \
     -H "Content-Type: application/json" \
     -d @new_problem.json
   ```
3. **Test in UI**
4. **Publish** (change status to "published")

### Making Code Changes

1. **Backend changes**:
   ```powershell
   # Edit code
   # Backend auto-reloads in dev mode
   # Or restart: docker-compose restart backend
   ```

2. **Frontend changes**:
   ```powershell
   # Edit code
   # Frontend auto-reloads via Vite HMR
   ```

3. **Database changes**:
   ```powershell
   # Edit models
   docker-compose exec backend alembic revision --autogenerate -m "change description"
   docker-compose exec backend alembic upgrade head
   ```

## 🎯 Demo Shortcuts

### Quick E01 Demo

1. http://localhost:5173/problems/E01
2. Build circuit: RX(-2.0) on q[0]
3. Simulate: 1024 shots
4. Verify: J=1, t=1, ℏ=1
5. Expected: ~29% |0⟩, ~71% |1⟩

### Show API Documentation

http://localhost:8000/docs

### Show All 100 Problems

http://localhost:5173/problems

## 📚 Documentation Files

- **README.md** - Project overview
- **SETUP.md** - Detailed setup instructions
- **DEMO_SCRIPT.md** - Client demonstration flow
- **TECHNICAL_SUMMARY.md** - Architecture details
- **PROJECT_STATUS.md** - Current status
- **QUICK_REFERENCE.md** - This file

## 🔑 Default Credentials

### Database
- **Host**: localhost
- **Port**: 5432
- **Database**: qkrishi_db
- **User**: qkrishi
- **Password**: qkrishi_dev_password

### Notes
- Change these for production!
- Stored in `docker-compose.yml` and `.env` files

## 🎨 UI Color Scheme

- **Primary (Cyan)**: #00d4ff
- **Secondary (Violet)**: #8b5cf6
- **Background (Navy)**: #0a1929
- **Accent (Blue)**: #1e3a5f

## 🧮 E01 Expected Results

**Problem**: Two-Site Quantum Hopping  
**Circuit**: RX(-2.0) on qubit 0  
**Parameters**: J=1.0, t=1.0, ℏ=1.0

**Analytical**:
- P₀(t) = cos²(1) ≈ 0.2919
- P₁(t) = sin²(1) ≈ 0.7081

**Simulation** (1024 shots):
- |0⟩ ≈ 29-30%
- |1⟩ ≈ 70-71%

**Tolerance**: ±5% for shot-based

---

*Keep this file handy during development and demonstrations!*
