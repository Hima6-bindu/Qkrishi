"""API endpoints for problem management."""
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_, and_

from app.db import get_db
from app.models import Problem, Category, Hint
from app.schemas.problem import (
    ProblemResponse,
    ProblemListItem,
    ProblemCreate,
    ProblemUpdate,
    CategoryResponse,
    HintResponse,
    DifficultyLevel,
    PublicationStatus,
)

router = APIRouter()


@router.get("/", response_model=dict)
async def list_problems(
    search: Optional[str] = Query(None, description="Search in title and description"),
    category: Optional[str] = Query(None, description="Filter by category code"),
    difficulty: Optional[List[str]] = Query(None, description="Filter by difficulty"),
    tags: Optional[List[str]] = Query(None, description="Filter by tags"),
    min_qubits: Optional[int] = Query(None, ge=1, description="Minimum qubits"),
    max_qubits: Optional[int] = Query(None, le=10, description="Maximum qubits"),
    publication_status: Optional[List[str]] = Query(["published"], description="Filter by status"),
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(20, ge=1, le=100, description="Items per page"),
    db: Session = Depends(get_db)
):
    """
    List all problems with filtering, search, and pagination.
    Default shows only published problems.
    """
    query = db.query(Problem).join(Category)
    
    # Search filter
    if search:
        query = query.filter(
            or_(
                Problem.title.ilike(f"%{search}%"),
                Problem.problem_statement.ilike(f"%{search}%"),
                Problem.problem_id.ilike(f"%{search}%"),
            )
        )
    
    # Category filter
    if category:
        query = query.filter(Category.code == category)
    
    # Difficulty filter
    if difficulty:
        query = query.filter(Problem.difficulty.in_(difficulty))
    
    # Tags filter
    if tags:
        for tag in tags:
            query = query.filter(Problem.tags.contains([tag]))
    
    # Qubit range filter
    if min_qubits is not None:
        query = query.filter(Problem.num_qubits >= min_qubits)
    if max_qubits is not None:
        query = query.filter(Problem.num_qubits <= max_qubits)
    
    # Publication status filter
    if publication_status:
        query = query.filter(Problem.publication_status.in_(publication_status))
    
    # Count total
    total = query.count()
    
    # Pagination
    offset = (page - 1) * page_size
    problems = query.order_by(Problem.id).offset(offset).limit(page_size).all()
    
    # Format response
    items = [
        {
            "id": p.id,
            "problem_id": p.problem_id,
            "title": p.title,
            "category_code": p.category.code,
            "category_name": p.category.name,
            "difficulty": p.difficulty,
            "tags": p.tags,
            "num_qubits": p.num_qubits,
            "estimated_time_minutes": p.estimated_time_minutes,
            "prerequisites": p.prerequisites,
            "publication_status": p.publication_status,
        }
        for p in problems
    ]
    
    return {
        "items": items,
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": (total + page_size - 1) // page_size,
    }


@router.get("/{problem_id}", response_model=ProblemResponse)
async def get_problem(
    problem_id: str, 
    db: Session = Depends(get_db),
    user_subscription_status: Optional[str] = Query(None, description="User subscription status (free/premium)")
):
    """
    Get full details of a specific problem by problem_id (e.g., 'A01', 'E01').
    Solution and reference implementation are only available for premium subscribers ($50/month plan).
    """
    # Support both A01 and legacy E01 aliases
    problem = db.query(Problem).filter(
        or_(
            Problem.problem_id == problem_id,
            and_(problem_id.upper() == "E01", Problem.problem_id == "A01"),
            and_(problem_id.upper() == "A01", Problem.problem_id == "E01")
        )
    ).first()
    
    if not problem:
        raise HTTPException(status_code=404, detail=f"Problem {problem_id} not found")
    
    # Check if user has active premium status
    is_premium = bool(user_subscription_status and user_subscription_status.strip().lower() == "premium")
    
    # For non-premium users, strictly redact all solution details
    if not is_premium:
        problem.full_solution = None
        problem.reference_qiskit_code = None
        problem.reference_circuit = None
        problem.solution_circuit_explanation = None
    
    return problem


@router.get("/{problem_id}/hints", response_model=List[HintResponse])
async def get_problem_hints(
    problem_id: str,
    max_level: Optional[int] = Query(None, ge=1, le=5, description="Maximum hint level to return"),
    db: Session = Depends(get_db)
):
    """Get ordered hints for a problem."""
    # Support both A01 and legacy E01 aliases
    problem = db.query(Problem).filter(
        or_(
            Problem.problem_id == problem_id,
            and_(problem_id.upper() == "E01", Problem.problem_id == "A01"),
            and_(problem_id.upper() == "A01", Problem.problem_id == "E01")
        )
    ).first()
    
    if not problem:
        raise HTTPException(status_code=404, detail=f"Problem {problem_id} not found")
    
    query = db.query(Hint).filter(Hint.problem_id == problem.id).order_by(Hint.level)
    
    if max_level:
        query = query.filter(Hint.level <= max_level)
    
    hints = query.all()
    return hints


@router.get("/categories/", response_model=List[CategoryResponse])
async def list_categories(db: Session = Depends(get_db)):
    """List all problem categories with problem counts."""
    categories = db.query(Category).order_by(Category.sort_order).all()
    
    result = []
    for cat in categories:
        problem_count = db.query(Problem).filter(
            Problem.category_id == cat.id,
            Problem.publication_status == PublicationStatus.PUBLISHED
        ).count()
        
        result.append({
            "id": cat.id,
            "code": cat.code,
            "name": cat.name,
            "description": cat.description,
            "sort_order": cat.sort_order,
            "problem_count": problem_count,
        })
    
    return result


@router.post("/", response_model=ProblemResponse, status_code=201)
async def create_problem(problem: ProblemCreate, db: Session = Depends(get_db)):
    """Create a new problem (admin/content author only)."""
    # Check if problem_id already exists
    existing = db.query(Problem).filter(Problem.problem_id == problem.problem_id).first()
    if existing:
        raise HTTPException(status_code=400, detail=f"Problem {problem.problem_id} already exists")
    
    # Get category
    category = db.query(Category).filter(Category.code == problem.category_code).first()
    if not category:
        raise HTTPException(status_code=400, detail=f"Category {problem.category_code} not found")
    
    # Create problem
    db_problem = Problem(
        **problem.model_dump(exclude={"category_code"}),
        category_id=category.id
    )
    
    db.add(db_problem)
    db.commit()
    db.refresh(db_problem)
    
    return db_problem


@router.put("/{problem_id}", response_model=ProblemResponse)
async def update_problem(
    problem_id: str,
    problem_update: ProblemUpdate,
    db: Session = Depends(get_db)
):
    """Update an existing problem (admin/content author only)."""
    db_problem = db.query(Problem).filter(Problem.problem_id == problem_id).first()
    
    if not db_problem:
        raise HTTPException(status_code=404, detail=f"Problem {problem_id} not found")
    
    # Update fields
    update_data = problem_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_problem, field, value)
    
    db.commit()
    db.refresh(db_problem)
    
    return db_problem
