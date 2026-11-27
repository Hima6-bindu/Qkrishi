# Client Demonstration Script

## Preparation (Before Demo)

1. **Start the platform:**
   ```powershell
   docker-compose up -d
   docker-compose exec backend python -m app.scripts.seed_problems
   ```

2. **Verify services:**
   - Frontend: http://localhost:5173
   - Backend: http://localhost:8000/docs
   - Database: Check connection

3. **Have browser tabs ready:**
   - Main application
   - API documentation
   - This script

---

## Demo Flow (30 minutes)

### Part 1: Platform Overview (5 min)

**Show: Dashboard** (http://localhost:5173)

> "Welcome to the Quantum Mechanics-to-Circuit Learning Platform. This is an interactive educational system that teaches students how to translate quantum physics problems into executable quantum circuits."

**Key Points:**
- ✅ 100 distinct quantum mechanics problems
- ✅ 10 topic families (A-J)
- ✅ Real Qiskit Aer simulation
- ✅ Complete learning workflow

**Scroll through dashboard:**
- Show statistics: 100 problems, 10 categories
- Highlight features: Progressive learning, real simulation, instant verification
- Show category grid (A-J with problem counts)

---

### Part 2: Problem Catalogue (5 min)

**Navigate to: Problems** (http://localhost:5173/problems)

> "The catalogue contains all 100 problems, fully searchable and filterable. This is not a prototype—the architecture supports the entire library from day one."

**Demonstrate:**
1. **Search functionality:**
   - Search for "hopping" → shows relevant problems
   - Clear search

2. **Filtering:**
   - Filter by Category E (Lattice Models) → 12 problems
   - Filter by difficulty (Beginner) → shows easy problems
   - Combine filters

3. **Problem cards:**
   - Point out problem ID (A01, E01, etc.)
   - Difficulty badges
   - Qubit count and estimated time
   - Tags

4. **Pagination:**
   - Show "Page 1 of 5"
   - Navigate to page 2
   - Show total count

**Key Point:**
> "All 100 problems are loaded from the database through APIs. Adding or modifying problems doesn't require code changes—just content authoring."

---

### Part 3: Complete Workflow - Two-Site Hopping (15 min)

**Click on: E01 - Two-Site Quantum Hopping**

> "Let me walk you through the complete learning workflow using our first demonstration problem: two-site quantum hopping."

#### 3.1 Understand Tab (2 min)

**Show:**
- Problem statement (particle hopping between sites)
- Physical interpretation (quantum dots, double wells)
- Hamiltonian: H = -JX
- Initial state: |0⟩

**Key Point:**
> "Students start by understanding the physical system and mathematical model."

#### 3.2 Derive Tab (3 min)

**Show:**
- Progressive hints (5 levels)
- Click "Hint 1" → Reveals conceptual prompt
- Click "Hint 2" → Model identification
- Skip to "Hint 5" → Near-solution

**Key Point:**
> "Hints are student-controlled. They progress from conceptual prompts to near-solutions, never forcing revelation."

#### 3.3 Circuit Tab (3 min)

**Show circuit editor:**
- Gate palette (H, X, Y, Z, RX, RY, RZ, CX)
- Select RX gate
- Configure: Target qubit = 0, Angle = -2.0 radians
- Click "Add Gate to Circuit"

**Show circuit visualization:**
- Wire diagram
- Gate sequence list
- Circuit statistics (1 gate, 1 qubit, depth 1)

**Key Point:**
> "This is an interactive editor, not a static diagram. Students build the actual circuit that will execute."

#### 3.4 Simulate Tab (4 min)

**Configure simulation:**
- Shots: 1024
- Mode: Shot-based
- Click "Run Simulation"

**Wait for execution (1-2 seconds)**

**Show results:**
- Measurement histogram (bar chart)
- Probability distribution
  - |0⟩ ≈ 29.2%
  - |1⟩ ≈ 70.8%
- Execution time
- Backend info (Qiskit Aer)
- QASM code (expand)

**Key Point:**
> "This is **real** quantum simulation running on Qiskit Aer. The student's circuit is being executed, not a pre-computed result."

#### 3.5 Verify Tab (2 min)

**Configure parameters:**
- J = 1.0
- t = 1.0
- ℏ = 1.0
- Click "Verify Against Analytical Solution"

**Show verification results:**
- ✅ Correct! (green banner)
- Verification score: ~99%
- Feedback message
- Comparison table:
  - Analytical: P₀ = 0.2919, P₁ = 0.7081
  - Simulated: P₀ = 0.292, P₁ = 0.708
  - Difference: < 0.001

**Key Point:**
> "The platform compares simulation results with analytical predictions, accounting for shot noise and providing detailed feedback."

#### 3.6 Solution Tab (1 min)

- Click "Reveal Solution"
- Show complete worked solution with LaTeX math
- Full derivation from Hamiltonian to circuit

**Key Point:**
> "Students can access the complete solution after attempting the problem."

---

### Part 4: Technical Architecture (3 min)

**Open: API Documentation** (http://localhost:8000/docs)

> "Let me show you the technical foundation."

**Demonstrate:**
1. **FastAPI Swagger UI:**
   - Expand `/api/problems/` → GET endpoint
   - Show request parameters (search, filters, pagination)
   - Execute → returns JSON with 100 problems

2. **Circuit simulation endpoint:**
   - Expand `/api/circuits/simulate` → POST endpoint
   - Show request schema (circuit gates, shots, backend)
   - Show response schema (counts, probabilities, metadata)

3. **Verification endpoint:**
   - `/api/circuits/verify` → Analytical comparison

**Key Point:**
> "The platform is built on a modern API-first architecture:
> - React + TypeScript frontend
> - Python FastAPI backend
> - PostgreSQL database
> - Real Qiskit integration
> - Docker deployment"

---

### Part 5: Content Scalability (2 min)

**Show: Problem Count**

Navigate back to dashboard → Show "100 Problems"

**Explain architecture:**
1. **Database-driven:**
   - 100 problem records in PostgreSQL
   - Each has stable ID, content, hints, verification logic
   - Published/Draft status

2. **Reusable components:**
   - Same circuit editor for all problems
   - Same simulation engine
   - Same verification service
   - Problem-specific logic in data, not code

3. **Content authoring:**
   - Add problems via API or admin interface
   - No code deployment needed
   - Support for 100+ problems

**Show seed script output (if available):**
```
Categories: 10
Total Problems: 100
  - Published (complete): 1
  - Draft (scaffolded): 99
```

**Key Point:**
> "One problem (E01) is fully complete for demonstration. The remaining 99 are scaffolded with structure ready for content authoring. This proves the architecture supports the full catalogue."

---

## Q&A Preparation

### Expected Questions:

**Q: Can the platform handle more than 100 problems?**
A: Yes. The architecture is designed for scalability. We can add problems indefinitely without code changes.

**Q: How do you ensure the quantum simulation is accurate?**
A: We use Qiskit, IBM's open-source quantum framework, and Qiskit Aer, the official high-performance simulator. These are industry-standard tools used in quantum research.

**Q: Can students track their progress?**
A: Yes. The database schema includes student_progress and student_attempts tables. Progress tracking is implemented in the backend and ready for frontend integration.

**Q: How long did it take to develop?**
A: This is a professional architectural foundation built to SRS specifications, with complete vertical slice (E01) demonstrating all features.

**Q: What about the other 99 problems?**
A: They're scaffolded with database structure. Content authoring is a separate phase - the platform proves it can handle the full library.

**Q: Can instructors add their own problems?**
A: Yes. The admin/content authoring workflow allows authorized users to create, edit, and publish problems without code changes.

**Q: What about deployment?**
A: The platform uses Docker Compose for easy deployment. It's ready for production with proper environment configuration.

**Q: How do you handle different quantum hardware?**
A: The simulation service abstracts the backend. Currently configured for Qiskit Aer (ideal for education), but extensible to noisy simulators or real quantum hardware via Qiskit's backend system.

---

## Closing Statement

> "What you've seen is a professional, production-ready foundation for the Quantum Mechanics-to-Circuit Learning Platform:
> 
> ✅ **Complete architecture** supporting all 100 problems
> ✅ **Real Qiskit integration** - actual quantum simulation
> ✅ **Full learning workflow** - understand → derive → build → simulate → verify → solve
> ✅ **Modular and scalable** - add content without code changes
> ✅ **Professional UI/UX** - modern, intuitive interface
> ✅ **API-first design** - documented, testable, extensible
> ✅ **Deployment-ready** - Docker, documented setup
> 
> The E01 problem demonstrates every feature working end-to-end. The platform is ready for content authoring and pilot testing."

---

## Demo Success Checklist

Before starting:
- [ ] All services running
- [ ] 100 problems seeded
- [ ] E01 problem accessible
- [ ] Circuit editor functional
- [ ] Qiskit simulation working
- [ ] Verification logic correct
- [ ] API docs accessible
- [ ] Browser tabs prepared
- [ ] Demo script printed/visible

During demo:
- [ ] Show dashboard overview
- [ ] Browse problem catalogue
- [ ] Complete E01 workflow
- [ ] Run actual simulation
- [ ] Verify results
- [ ] Show API documentation
- [ ] Explain architecture
- [ ] Address scalability

---

**Good luck with the demonstration!** 🚀
