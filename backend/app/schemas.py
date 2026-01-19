from pydantic import BaseModel, HttpUrl
from typing import List, Optional, Dict, Any
from enum import Enum
from datetime import datetime

class AnalysisMode(str, Enum):
    SINGLE = "single"
    CRAWL = "crawl"

class AnalysisConfig(BaseModel):
    mode: AnalysisMode = AnalysisMode.SINGLE
    max_pages: int = 1
    max_depth: int = 0
    crawl_domain: Optional[str] = None # Restrict to this domain

class PageMetrics(BaseModel):
    word_count: int = 0
    h1_count: int = 0
    image_count: int = 0
    images_missing_alt: int = 0
    title_length: int = 0
    meta_description_length: int = 0
    # Add more as needed

class ParsedPage(BaseModel):
    url: str
    status_code: int
    title: Optional[str] = None
    meta_description: Optional[str] = None
    canonical_url: Optional[str] = None
    h1s: List[str] = []
    images: List[Dict[str, str]] = [] # src, alt
    links: List[str] = []
    external_links: List[str] = []
    scripts: List[str] = [] # src or content snippet (for JSON-LD)
    metrics: PageMetrics = PageMetrics()
    fetch_time_ms: int = 0

class CheckResult(BaseModel):
    code: str
    severity: str # critical, warning, info
    title: str
    description: str
    recommendation: Optional[str] = None
    evidence: Optional[Dict[str, Any]] = None

class AnalysisRequest(BaseModel):
    project_id: Optional[int] = None
    url: str
    mode: AnalysisMode = AnalysisMode.SINGLE
    crawl: Optional[AnalysisConfig] = None

class AnalysisResponse(BaseModel):
    analysis_id: int
    status: str
