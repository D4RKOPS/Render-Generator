from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class GenerateRequest(BaseModel):
    prompt: str
    style: str = "photorealistic"  # photorealistic, conceptual, sketch

class JobResponse(BaseModel):
    job_id: str
    status: str  # processing, completed, failed
    created_at: str
    result_url: Optional[str] = None
    error: Optional[str] = None