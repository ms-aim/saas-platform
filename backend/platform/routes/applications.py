
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, ConfigDict, Field, HttpUrl
from sqlalchemy.orm import Session

from database import get_db
from models.application import Application

router = APIRouter(
    prefix="/applications",
    tags=["Applications"]
)


class ApplicationCreate(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    slug: str = Field(min_length=1, max_length=100)
    backend_url: HttpUrl | None = None
    description: str | None = Field(default=None, max_length=500)


class ApplicationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    slug: str
    backend_url: str | None
    description: str | None
    is_active: bool
    created_at: object
    updated_at: object


@router.post("/", response_model=ApplicationResponse, status_code=201)
def create_application(
    application_data: ApplicationCreate,
    db: Session = Depends(get_db)
):
    existing = db.query(Application).filter(
        (Application.name == application_data.name) |
        (Application.slug == application_data.slug)
    ).first()

    if existing:
        raise HTTPException(
            status_code=409,
            detail="Application name or slug already exists"
        )

    new_application = Application(
        name=application_data.name,
        slug=application_data.slug,
        backend_url=str(application_data.backend_url)
        if application_data.backend_url else None,
        description=application_data.description
    )

    db.add(new_application)
    db.commit()
    db.refresh(new_application)

    return new_application


@router.get("/", response_model=list[ApplicationResponse])
def get_applications(db: Session = Depends(get_db)):
    return db.query(Application).order_by(Application.id).all()


@router.get("/{application_id}", response_model=ApplicationResponse)
def get_application(
    application_id: int,
    db: Session = Depends(get_db)
):
    application = db.query(Application).filter(
        Application.id == application_id
    ).first()

    if not application:
        raise HTTPException(status_code=404, detail="Application not found")

    return application


@router.patch("/{application_id}/status", response_model=ApplicationResponse)
def update_application_status(
    application_id: int,
    is_active: bool,
    db: Session = Depends(get_db)
):
    application = db.query(Application).filter(
        Application.id == application_id
    ).first()

    if not application:
        raise HTTPException(status_code=404, detail="Application not found")

    application.is_active = is_active

    db.commit()
    db.refresh(application)

    return application


# Request schema for updating backend URL
class BackendURLUpdate(BaseModel):
    backend_url: HttpUrl


# Update an application's backend URL
@router.patch("/{application_id}/backend-url", response_model=ApplicationResponse)
def update_backend_url(
    application_id: int,
    url_data: BackendURLUpdate,
    db: Session = Depends(get_db)
):
    application = db.query(Application).filter(
        Application.id == application_id
    ).first()

    if not application:
        raise HTTPException(
            status_code=404,
            detail="Application not found"
        )

    application.backend_url = str(url_data.backend_url)

    db.commit()
    db.refresh(application)

    return application



import httpx


@router.get("/{application_id}/health")
def check_application_health(
    application_id: int,
    db: Session = Depends(get_db)
):
    application = db.query(Application).filter(
        Application.id == application_id
    ).first()

    if not application:
        raise HTTPException(
            status_code=404,
            detail="Application not found"
        )

    if not application.is_active:
        return {
            "application": application.name,
            "status": "inactive",
            "message": "Application is deactivated"
        }

    if not application.backend_url:
        return {
            "application": application.name,
            "status": "unknown",
            "message": "Backend URL is not configured"
        }

    try:
        response = httpx.get(
            f"{application.backend_url.rstrip('/')}/health",
            timeout=5.0
        )

        if response.status_code == 200:
            return {
                "application": application.name,
                "status": "healthy",
                "backend_url": application.backend_url,
                "response": response.json()
            }

        return {
            "application": application.name,
            "status": "unhealthy",
            "http_status": response.status_code
        }

    except httpx.RequestError:
        return {
            "application": application.name,
            "status": "unreachable",
            "backend_url": application.backend_url
        }


@router.get("/dashboard/summary")
def application_dashboard(db: Session = Depends(get_db)):
    applications = db.query(Application).order_by(Application.id).all()

    results = []
    healthy_count = 0
    active_count = 0

    for application in applications:

        if not application.is_active:
            status = "inactive"

        elif not application.backend_url:
            status = "unknown"

        else:
            try:
                response = httpx.get(
                    f"{application.backend_url.rstrip('/')}/health",
                    timeout=5.0
                )

                if response.status_code == 200:
                    status = "healthy"
                    healthy_count += 1
                else:
                    status = "unhealthy"

            except httpx.RequestError:
                status = "unreachable"

        if application.is_active:
            active_count += 1

        results.append({
            "id": application.id,
            "name": application.name,
            "slug": application.slug,
            "backend_url": application.backend_url,
            "is_active": application.is_active,
            "status": status
        })

    return {
        "total_applications": len(applications),
        "active_applications": active_count,
        "healthy_applications": healthy_count,
        "applications": results
    }
