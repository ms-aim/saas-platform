
from fastapi import FastAPI

app = FastAPI(
    title="SaaS Platform API",
    description="Central API for managing independent web applications",
    version="1.0.0"
)

@app.get("/")
def home():
    return {
        "message": "Welcome to SaaS Platform API",
        "status": "running",
        "version": "1.0.0"
    }

@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }
