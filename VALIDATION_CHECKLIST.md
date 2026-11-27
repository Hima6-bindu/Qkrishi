# Platform Validation Checklist

Use this checklist to verify the platform is working correctly before demonstrations or deployments.

## 🚀 Pre-Flight Checks

### Environment
- [ ] Docker Desktop is running
- [ ] No port conflicts (5173, 8000, 5432)
- [ ] At least 4GB RAM available
- [ ] At least 2GB disk space available

### Services
- [ ] `docker-compose ps` shows all services as "Up"
- [ ] Frontend accessible at http://localhost:5173
- [ ] Backend accessible at http://localhost:8000
- [ ] API docs accessible at http://localhost:8000/docs

## 🏥 Health Checks

### Backend Health
```powershell
curl http://localhost:8000/health
```
- [ ] Returns `{"status": "healthy"}`

### Database Health
```powershell
curl http://localhost:8000/api/health/db
```
- [ ] Returns `{"status": "healthy", "database": "connected"}`

### Quantum Engine Health
```powershell
curl http://localhost:8000/api/health/quantum
```
- [ ] Returns qiskit_version and qiskit_aer_version

## 📊 Database Validation

### Problem Count
```powershell
curl http://localhost:8000/api/problems/ | jq '.total'
```
- [ ] Returns `100`

### Categories Count
```powershell
curl http://localhost:8000/api/problems/categories/ | jq 'length'
```
- [ ] Returns `10`

### E01 Exists
```powershell
curl http://localhost:8000/api/problems/E01
```
- [ ] Returns problem details with title "Two-Site Quantum Hopping"
- [ ] Has 5 hints
- [ ] Has full_solution content

## 🎨 Frontend Validation

### Dashboard
- [ ] Load http://localhost:5173
- [ ] Dashboard displays without errors
- [ ] Shows "100" total problems
- [ ] Shows "10" topic families
- [ ] Category grid displays A-J
- [ ] No console errors in browser DevTools

### Problem Catalogue
- [ ] Navigate to "Problems" page
- [ ] Grid displays 20 problems (first page)
- [ ] Shows "Showing X of 100 problems"
- [ ] Search box present
- [ ] Category filter dropdown works
- [ ] Difficulty filter buttons work
- [ ] Pagination controls visible
- [ ] Can navigate to page 2

### Search Functionality
- [ ] Search for "hopping" finds E01
- [ ] Search for "qubit" finds results
- [ ] Clear search resets results
- [ ] Search updates URL params

### Filter Functionality
- [ ] Filter by Category E shows ~12 problems
- [ ] Filter by Beginner difficulty shows results
- [ ] Combined filters work
- [ ] Filter updates URL params

## 🧪 E01 Complete Workflow

### Step 1: Problem Access
- [ ] Navigate to http://localhost:5173/problems/E01
- [ ] Problem loads without errors
- [ ] Title displays: "Two-Site Quantum Hopping"
- [ ] Problem ID shows: "E01"
- [ ] Difficulty badge visible
- [ ] 6 tabs visible: Understand, Derive, Circuit, Simulate, Verify, Solution

### Step 2: Understand Tab
- [ ] Tab is active by default
- [ ] Problem statement displays with LaTeX
- [ ] Physical interpretation section visible
- [ ] Hamiltonian displayed: H = -JX
- [ ] Initial state displayed: |ψ(0)⟩ = |0⟩
- [ ] Mathematical expressions render correctly (no raw LaTeX)

### Step 3: Derive Tab
- [ ] Click "Derive" tab
- [ ] 5 hint boxes visible
- [ ] Hints initially collapsed
- [ ] Click "Hint 1" - reveals content
- [ ] Click "Hint 2" - reveals content
- [ ] All hints expandable
- [ ] Final expressions section visible

### Step 4: Circuit Tab
- [ ] Click "Circuit" tab
- [ ] Circuit strategy text displays
- [ ] Gate palette shows: H, X, Y, Z, RX, RY, RZ, CX
- [ ] "Your Circuit" section visible
- [ ] Circuit initially empty
- [ ] Add RX gate:
  - [ ] Select RX from palette
  - [ ] Set target qubit: 0
  - [ ] Set angle: -2.0
  - [ ] Click "Add Gate to Circuit"
- [ ] Gate appears in circuit diagram
- [ ] Gate appears in gate sequence list
- [ ] Circuit stats show: 1 gate, 1 qubit
- [ ] Can remove gate with trash icon
- [ ] Reset button clears circuit

### Step 5: Simulate Tab
- [ ] Click "Simulate" tab
- [ ] Configuration panel visible
- [ ] Shots input shows 1024
- [ ] Mode buttons: Shot-based / Statevector
- [ ] "Run Simulation" button enabled (after adding gates)
- [ ] Click "Run Simulation"
- [ ] Button shows loading state
- [ ] Simulation completes in < 5 seconds
- [ ] Results panel appears
- [ ] Measurement histogram displays
- [ ] Shows approximately:
  - [ ] |0⟩ ≈ 29-30%
  - [ ] |1⟩ ≈ 70-71%
- [ ] Simulation details show:
  - [ ] Execution time in ms
  - [ ] Backend: qasm_simulator or Qiskit Aer
  - [ ] Gate count: 1
- [ ] QASM code expandable
- [ ] No simulation errors

### Step 6: Verify Tab
- [ ] Click "Verify" tab
- [ ] Physical parameters section visible
- [ ] Parameters show: J=1.0, t=1.0, hbar=1.0
- [ ] "Verify Against Analytical Solution" button enabled
- [ ] Click verify button
- [ ] Verification completes quickly
- [ ] Result shows:
  - [ ] Green checkmark or "Correct!" message
  - [ ] Verification score ≥ 90%
  - [ ] Progress bar displays
  - [ ] Feedback text explains results
- [ ] Comparison table shows:
  - [ ] Analytical P_0 ≈ 0.2919
  - [ ] Analytical P_1 ≈ 0.7081
  - [ ] Simulated values close to analytical
  - [ ] Differences < 0.05
- [ ] No common mistakes detected (if circuit correct)

### Step 7: Solution Tab
- [ ] Click "Solution" tab
- [ ] "Reveal Solution" button visible
- [ ] Warning message about attempting first
- [ ] Click "Reveal Solution"
- [ ] Complete solution displays
- [ ] Mathematical derivation visible
- [ ] Step-by-step explanation present
- [ ] Circuit implementation explained
- [ ] No rendering errors

## ⚡ Advanced Features

### Statevector Simulation
- [ ] In Simulate tab, select "Statevector" mode
- [ ] Run simulation
- [ ] Results show ideal probabilities (not shot-based)
- [ ] No measurement counts, only probabilities
- [ ] Values more precise than shot-based

### Variable Parameters
- [ ] In Verify tab, change J to 2.0
- [ ] Re-verify
- [ ] Analytical values update
- [ ] Verification reflects new parameters

### Multiple Gates
- [ ] In Circuit tab, add multiple gates
- [ ] Circuit diagram updates
- [ ] Gate sequence shows all gates in order
- [ ] Depth increases
- [ ] Simulation still works

### Error Handling
- [ ] Try to simulate without adding gates
- [ ] Should show appropriate error/warning
- [ ] Try to verify without simulation
- [ ] Should show appropriate message

## 🔧 API Validation

### OpenAPI Documentation
- [ ] Navigate to http://localhost:8000/docs
- [ ] Swagger UI loads
- [ ] All endpoints listed
- [ ] Can expand endpoint details
- [ ] Try out feature works:
  - [ ] Execute GET /api/problems/
  - [ ] Returns 200 status
  - [ ] Response includes problem array

### CORS
- [ ] Frontend can call backend APIs
- [ ] No CORS errors in browser console
- [ ] Requests complete successfully

## 📱 Browser Compatibility

### Chrome/Edge
- [ ] All features work
- [ ] No console errors
- [ ] UI renders correctly

### Firefox
- [ ] All features work
- [ ] No console errors
- [ ] UI renders correctly

### Safari (if Mac available)
- [ ] All features work
- [ ] No console errors
- [ ] UI renders correctly

## 🎯 Performance Benchmarks

### Load Times
- [ ] Dashboard loads in < 2 seconds
- [ ] Problem catalogue loads in < 2 seconds
- [ ] E01 problem loads in < 1 second
- [ ] No visible lag in UI interactions

### Simulation Performance
- [ ] 1-qubit simulation: < 1 second
- [ ] 2-qubit simulation: < 2 seconds
- [ ] 1024 shots completes quickly

### API Response Times
- [ ] /api/problems/ responds in < 200ms
- [ ] /api/problems/E01 responds in < 100ms
- [ ] Circuit simulation responds in < 2 seconds

## 🔒 Security Checks

### Environment Variables
- [ ] No secrets in git
- [ ] .env files in .gitignore
- [ ] Database password not default in production

### Input Validation
- [ ] API validates request schemas
- [ ] Frontend validates form inputs
- [ ] Invalid circuits rejected with clear errors

### Error Messages
- [ ] No sensitive information in error messages
- [ ] Stack traces not exposed in production mode

## 📄 Documentation Validation

### File Presence
- [ ] README.md exists and is comprehensive
- [ ] SETUP.md exists with clear instructions
- [ ] DEMO_SCRIPT.md exists for presentation
- [ ] TECHNICAL_SUMMARY.md exists with architecture
- [ ] PROJECT_STATUS.md exists with current state
- [ ] QUICK_REFERENCE.md exists with commands
- [ ] This VALIDATION_CHECKLIST.md exists

### Code Comments
- [ ] Backend code has docstrings
- [ ] Frontend components have comments
- [ ] Complex logic is explained

## 🎬 Demo Readiness

### Presentation Materials
- [ ] Demo script printed/accessible
- [ ] Browser tabs prepared
- [ ] Example circuit ready (RX(-2.0))
- [ ] Expected results known

### Fallback Plans
- [ ] Screenshots of working system
- [ ] Video recording (optional)
- [ ] Offline API documentation
- [ ] Backup database with seed data

## ✅ Final Go/No-Go Decision

Review all sections above. The platform is ready for demonstration if:

- [ ] ALL health checks pass
- [ ] Database has 100 problems
- [ ] E01 complete workflow works end-to-end
- [ ] No critical errors
- [ ] Performance is acceptable
- [ ] Documentation is complete

**Validation Status**: ___________  
**Validated By**: ___________  
**Date**: ___________  
**Ready for Demo**: YES / NO  

---

## 🐛 Common Issues and Fixes

### Issue: "Cannot connect to backend"
**Fix**: `docker-compose restart backend`

### Issue: "No problems showing"
**Fix**: `docker-compose exec backend python -m app.scripts.seed_problems`

### Issue: "Simulation fails"
**Fix**: Check circuit has gates, check backend logs

### Issue: "Port already in use"
**Fix**: Stop conflicting service or change ports in docker-compose.yml

### Issue: "Database connection error"
**Fix**: `docker-compose restart postgres`, wait 10 seconds

---

**Last Updated**: Ready for client demonstration  
**Next Validation**: After any significant code changes
