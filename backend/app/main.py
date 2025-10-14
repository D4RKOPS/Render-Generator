from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import JSONResponse
import uuid
from datetime import datetime

from app.config import get_settings
from app.gemini_client import GeminiClient
from app.storage import StorageManager
from app.models import GenerateRequest, JobResponse

app = FastAPI(title="AI Render Generator API")

# CORS para desarrollo
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],  # Vite y CRA
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Servir archivos estáticos (renders generados)
app.mount("/renders", StaticFiles(directory="renders"), name="renders")

# Inicializar servicios
settings = get_settings()
gemini_client = GeminiClient(settings.GEMINI_API_KEY)
storage = StorageManager()

# Almacenamiento simple en memoria (para demo - en producción usar Redis/DB)
jobs_db = {}


@app.get("/")
async def root():
    return {"message": "AI Render Generator API", "version": "1.0"}


@app.get("/health")
async def health():
    return {"status": "healthy"}


@app.post("/api/generate-from-image")
async def generate_from_image(
    image: UploadFile = File(...),
    prompt: str = Form(...),
    style: str = Form("photorealistic")
):
    """Genera render desde imagen + prompt"""
    
    # Validar tamaño
    contents = await image.read()
    if len(contents) > settings.MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="File too large (max 10MB)")
    
    # Validar formato
    if not image.content_type.startswith('image/'):
        raise HTTPException(status_code=400, detail="Invalid file format")
    
    # Crear job
    job_id = str(uuid.uuid4())
    jobs_db[job_id] = {
        "status": "processing",
        "created_at": datetime.now().isoformat(),
        "input_type": "image"
    }
    
    try:
        # Procesar imagen
        image_base64 = storage.process_image_to_base64(contents)
        
        # Llamar a Gemini
        rendered_image = await gemini_client.generate_from_image(
            image_base64, 
            prompt, 
            style
        )
        
        # Guardar resultado
        result_url = storage.save_render(rendered_image, job_id)
        
        # Actualizar job
        jobs_db[job_id].update({
            "status": "completed",
            "result_url": result_url
        })
        
        return JobResponse(
            job_id=job_id,
            status="completed",
            created_at=jobs_db[job_id]["created_at"],
            result_url=result_url
        )
        
    except Exception as e:
        jobs_db[job_id].update({
            "status": "failed",
            "error": str(e)
        })
        raise HTTPException(status_code=500, detail=f"Generation failed: {str(e)}")


@app.post("/api/generate-from-text")
async def generate_from_text(request: GenerateRequest):
    """Genera render desde solo texto"""
    
    # Crear job
    job_id = str(uuid.uuid4())
    jobs_db[job_id] = {
        "status": "processing",
        "created_at": datetime.now().isoformat(),
        "input_type": "text"
    }
    
    try:
        # Llamar a Gemini
        rendered_image = await gemini_client.generate_from_text(
            request.prompt,
            request.style
        )
        
        # Guardar resultado
        result_url = storage.save_render(rendered_image, job_id)
        
        # Actualizar job
        jobs_db[job_id].update({
            "status": "completed",
            "result_url": result_url
        })
        
        return JobResponse(
            job_id=job_id,
            status="completed",
            created_at=jobs_db[job_id]["created_at"],
            result_url=result_url
        )
        
    except Exception as e:
        jobs_db[job_id].update({
            "status": "failed",
            "error": str(e)
        })
        raise HTTPException(status_code=500, detail=f"Generation failed: {str(e)}")


@app.get("/api/jobs/{job_id}")
async def get_job_status(job_id: str):
    """Obtiene el status de un job"""
    if job_id not in jobs_db:
        raise HTTPException(status_code=404, detail="Job not found")
    
    job = jobs_db[job_id]
    return JobResponse(
        job_id=job_id,
        status=job["status"],
        created_at=job["created_at"],
        result_url=job.get("result_url"),
        error=job.get("error")
    )


@app.get("/api/history")
async def get_history():
    """Retorna historial de renders (últimos 20)"""
    history = []
    for job_id, job in sorted(
        jobs_db.items(), 
        key=lambda x: x[1]["created_at"], 
        reverse=True
    )[:20]:
        history.append({
            "job_id": job_id,
            "status": job["status"],
            "created_at": job["created_at"],
            "result_url": job.get("result_url"),
            "input_type": job["input_type"]
        })
    
    return {"history": history}