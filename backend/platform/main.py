
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routes.applications import router as applications_router
from routes.lifecycle import router as lifecycle_router

app = FastAPI(
    title="SaaS Platform API",
    description="Central API for managing independent web applications",
    version="1.0.0"
)

# Allow React frontend to communicate with Platform API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register application management routes
app.include_router(applications_router)
app.include_router(lifecycle_router)


@app.get("/")
def home():
    return {
        "message": "Welcome to SaaS Platform API",
        "status": "running",
        "version": "1.0.0"
    }


@app.get("/health")
def health_check():
    return {"status": "healthy"}
