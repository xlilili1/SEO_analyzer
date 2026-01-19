from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from app.api import deps
from app.schemas import AnalysisRequest, AnalysisResponse
from app.models import AnalysisRun, Target, AnalysisStatus, Issue, Page
from app.worker import run_analysis_task

router = APIRouter()

@router.post("/", response_model=AnalysisResponse)
async def create_analysis(
    request: AnalysisRequest,
    db: AsyncSession = Depends(deps.get_db)
):
    # 1. Find or create target
    # Ideally should check for existing normalized URL in project
    # For V1, assuming project_id=1 if not provided, or logic to handle projects
    # Simplified: Find target by URL
    
    stmt = select(Target).where(Target.url == request.url)
    result = await db.execute(stmt)
    target = result.scalar_one_or_none()
    
    if not target:
        target = Target(
            url=request.url,
            normalized_url=request.url, # Add normalization logic here if needed
            project_id=request.project_id
        )
        db.add(target)
        await db.flush() # get ID

    # 2. Create Analysis Run
    config_dict = {}
    if request.crawl:
        config_dict = request.crawl.model_dump()
    
    analysis_run = AnalysisRun(
        target_id=target.id,
        status=AnalysisStatus.QUEUED,
        config=config_dict
    )
    db.add(analysis_run)
    await db.commit()
    await db.refresh(analysis_run)

    # 3. Enqueue Task
    run_analysis_task.delay(analysis_run.id)

    return AnalysisResponse(
        analysis_id=analysis_run.id,
        status=analysis_run.status
    )

@router.get("/{analysis_id}")
async def get_analysis_status(
    analysis_id: int,
    db: AsyncSession = Depends(deps.get_db)
):
    stmt = select(AnalysisRun).where(AnalysisRun.id == analysis_id)
    result = await db.execute(stmt)
    run = result.scalar_one_or_none()
    
    if not run:
        raise HTTPException(status_code=404, detail="Analysis not found")
        
    return {
        "analysis_id": run.id,
        "status": run.status,
        "summary": run.summary,
        "created_at": run.created_at,
        "finished_at": run.finished_at,
        "error": run.error_message
    }

@router.get("/{analysis_id}/report")
async def get_analysis_report(
    analysis_id: int,
    db: AsyncSession = Depends(deps.get_db)
):
    # This might be heavy, consider pagination for pages/issues
    stmt = select(AnalysisRun).where(AnalysisRun.id == analysis_id).options(
        selectinload(AnalysisRun.pages),
        selectinload(AnalysisRun.issues)
    )
    result = await db.execute(stmt)
    run = result.scalar_one_or_none()
    
    if not run:
        raise HTTPException(status_code=404, detail="Analysis not found")

    return {
        "analysis": {
            "id": run.id,
            "status": run.status,
            "summary": run.summary
        },
        "pages": run.pages,
        "issues": run.issues
    }
