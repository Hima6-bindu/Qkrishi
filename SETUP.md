# Setup Guide - Quantum Learning Platform

## Quick Start with Docker Compose (Recommended)

The fastest way to get the entire platform running:

```powershell
# 1. Start all services
docker-compose up -d

# 2. Wait for database to be ready (about 10 seconds)

# 3. Run database migrations and seed data
docker-compose exec backend alembic upgrade head
docker-compose exec backend python -m app.scripts.seed_problems

# 4. Access the application
# Frontend: http://localhost:5173
# Backend API: http://localhost:8000
# API Docs: http://localhost:8000/docs
```

That's it! The platform is now running with 100 problems seeded.

## Manual Setup (Development)

### Prerequisites

- Python 3.11+
- Node.js 18+
- PostgreSQL 16
- Git

### 1. Database Setup

```powershell
# Install PostgreSQL and create database
psql -U postgres
CREATE DATABASE qkrishi_db;
CREATE USER qkrishi WITH PASSWORD 'qkrishi_dev_password';
GRANT ALL PRIVILEGES ON DATABASE qkrishi_db TO qkrishi;
\q
```

### 2. Backend Setup

```powershell
cd backend

# Create virtual environment
python -m venv venv
.\venv\Scripts\activate  # Windows

# Install dependencies
pip install -r requirements.txt

# Configure environment
copy .env.example .env
# Edit .env with your database credentials

# Run migrations
alembic upgrade head

# Seed 100 problems
python -m app.scripts.seed_problems

# Start backend server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Backend will be running at http://localhost:8000

### 3. Frontend Setup

```powershell
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend will be running at http://localhost:5173

## Verification

### Test Backend

```powershell
# Health check
curl http://localhost:8000/health

# List problems
curl http://localhost:8000/api/problems/

# Get specific problem
curl http://localhost:8000/api/problems/E01
```

### Test Frontend

1. Open http://localhost:5173
2. Navigate to "Problems" to see the 100-problem catalogue
3. Click on "E01 - Two-Site Quantum Hopping"
4. Build a circuit: Add RX gate with angle -2.0 to qubit 0
5. Run simulation with 1024 shots
6. Verify against analytical solution

## Common Issues

### Issue: Database connection failed

**Solution:** Check that PostgreSQL is running and credentials in `.env` are correct

```powershell
# Check PostgreSQL status
Get-Service postgresql*

# Test connection
psql -U qkrishi -d qkrishi_db
```

### Issue: Import errors in Python

**Solution:** Ensure virtual environment is activated and dependencies installed

```powershell
.\venv\Scripts\activate
pip install -r requirements.txt
```

### Issue: Frontend not connecting to backend

**Solution:** Check CORS settings and API base URL

```powershell
# Backend .env should have:
CORS_ORIGINS=http://localhost:5173

# Frontend should proxy or use correct API URL
```

### Issue: Qiskit simulation fails

**Solution:** Verify Qiskit and Qiskit Aer are properly installed

```powershell
python -c "from qiskit import QuantumCircuit; from qiskit_aer import Aer; print('Qiskit OK')"
```

## Development Workflow

### Running Tests

```powershell
# Backend tests
cd backend
pytest

# Frontend tests (when implemented)
cd frontend
npm run test
```

### Database Migrations

```powershell
# Create new migration
cd backend
alembic revision --autogenerate -m "description"

# Apply migrations
alembic upgrade head

# Rollback
alembic downgrade -1
```

### Adding New Problems

```powershell
# Method 1: Through API (requires authentication)
curl -X POST http://localhost:8000/api/problems/ \
  -H "Content-Type: application/json" \
  -d @problem_data.json

# Method 2: Directly in seed script
# Edit backend/app/scripts/seed_problems.py
python -m app.scripts.seed_problems
```

## Production Deployment

### Environment Variables

Create production `.env` files:

**Backend `.env`:**
```
DATABASE_URL=postgresql://user:password@db-host:5432/qkrishi_prod
ENVIRONMENT=production
SECRET_KEY=<generate-secure-key>
CORS_ORIGINS=https://your-domain.com
```

**Frontend `.env`:**
```
VITE_API_BASE_URL=https://api.your-domain.com
```

### Docker Production Build

```powershell
# Build production images
docker-compose -f docker-compose.prod.yml build

# Run production stack
docker-compose -f docker-compose.prod.yml up -d
```

### Database Backup

```powershell
# Backup
pg_dump -U qkrishi qkrishi_db > backup_$(date +%Y%m%d).sql

# Restore
psql -U qkrishi qkrishi_db < backup_20241126.sql
```

## Architecture Overview

```
┌─────────────┐       ┌──────────────┐       ┌─────────────┐
│   Frontend  │──────▶│   Backend    │──────▶│  PostgreSQL │
│ React + TS  │       │   FastAPI    │       │             │
└─────────────┘       └──────────────┘       └─────────────┘
                             │
                             │
                      ┌──────▼──────┐
                      │   Qiskit    │
                      │  Aer Engine │
                      └─────────────┘
```

## Support

For issues or questions:
1. Check this setup guide
2. Review API documentation at http://localhost:8000/docs
3. Check application logs
4. Review the SRS document

## Next Steps

After successful setup:

1. **Explore the platform**: Browse all 100 problems
2. **Complete E01**: Work through the two-site hopping problem end-to-end
3. **Review architecture**: Understand the modular design
4. **Add content**: Complete the scaffolded problems with educational content
5. **Customize**: Adapt the platform for your specific needs
