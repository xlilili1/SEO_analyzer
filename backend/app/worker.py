from celery import Celery
import asyncio
from typing import List
from datetime import datetime
from sqlalchemy import select, update
from sqlalchemy.orm import selectinload

from app.config import settings
from app.db import AsyncSessionLocal
from app.models import AnalysisRun, AnalysisStatus, Page, Issue, Target
from app.seo.crawler import Crawler
from app.seo.rules import run_all_checks
from app.schemas import ParsedPage, CheckResult

celery_app = Celery(
    "worker",
    broker=settings.REDIS_URL,
    backend=settings.REDIS_URL
)

celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
)

async def process_analysis(analysis_run_id: int):
    async with AsyncSessionLocal() as session:
        # Fetch analysis run
        stmt = select(AnalysisRun).where(AnalysisRun.id == analysis_run_id).options(selectinload(AnalysisRun.target))
        result = await session.execute(stmt)
        run = result.scalar_one_or_none()
        
        if not run:
            print(f"Analysis run {analysis_run_id} not found")
            return

        # Update status to running
        run.status = AnalysisStatus.RUNNING
        run.started_at = datetime.utcnow()
        await session.commit()
        
        target_url = run.target.url
        # TODO: Parse config from run.config
        max_pages = 1 # Default single
        max_depth = 0
        if run.config:
            max_pages = run.config.get("max_pages", 1)
            max_depth = run.config.get("max_depth", 0)

        # Start Crawl
        crawler = Crawler(start_url=target_url, max_pages=max_pages, max_depth=max_depth)
        
        try:
            pages_processed = 0
            issues_count = {"critical": 0, "warning": 0, "info": 0}
            
            async with crawler:
                async for parsed_page in crawler.run():
                    pages_processed += 1
                    
                    # Create Page record
                    db_page = Page(
                        analysis_run_id=analysis_run_id,
                        url=parsed_page.url,
                        status_code=parsed_page.status_code,
                        title=parsed_page.title,
                        meta_description=parsed_page.meta_description,
                        fetch_time_ms=parsed_page.fetch_time_ms
                    )
                    session.add(db_page)
                    await session.flush() # Get ID

                    # Run Checks
                    check_results: List[CheckResult] = run_all_checks(parsed_page)
                    
                    for check in check_results:
                        db_issue = Issue(
                            analysis_run_id=analysis_run_id,
                            page_id=db_page.id,
                            code=check.code,
                            severity=check.severity,
                            title=check.title,
                            description=check.description,
                            recommendation=check.recommendation,
                            evidence=check.evidence
                        )
                        session.add(db_issue)
                        issues_count[check.severity] += 1
            
            # Update Run as Completed
            run.status = AnalysisStatus.COMPLETED
            run.finished_at = datetime.utcnow()
            run.summary = {
                "pages_crawled": pages_processed,
                "issues_count": issues_count,
                "score": max(0, 100 - (issues_count["critical"] * 10) - (issues_count["warning"] * 2)) # Simple scoring
            }
            await session.commit()
            
        except Exception as e:
            await session.rollback()
            run.status = AnalysisStatus.FAILED
            run.error_message = str(e)
            run.finished_at = datetime.utcnow()
            await session.commit()
            raise e

@celery_app.task(name="run_analysis_task")
def run_analysis_task(analysis_run_id: int):
    # wrapper for async function
    asyncio.run(process_analysis(analysis_run_id))
    return {"status": "completed", "analysis_run_id": analysis_run_id}
