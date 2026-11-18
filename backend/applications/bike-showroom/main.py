
from fastapi import FastAPI

app = FastAPI(
    title="Bike Showroom API",
    description="Backend API for Bike Showroom Management",
    version="1.0.0"
)

@app.get("/")
def home():
    return {
        "message": "Welcome to Bike Showroom API",
        "status": "running",
        "version": "1.0.0"
    }

@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }
