
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from services.health_checker import wait_for_application_health

from database import get_db
from models.application import Application

from services.application_config import (
    get_application_config,
    get_start_command
)

from services.process_manager import (
    get_process_status,
    start_application,
    stop_application,
    restart_application
)


router = APIRouter(
    prefix="/applications",
    tags=["Application Lifecycle"]
)


def get_managed_application(application_id: int, db: Session):
    application = db.query(Application).filter(
        Application.id == application_id,
        Application.is_deleted.is_(False)
    ).first()

    if application is None:
        raise HTTPException(
            status_code=404,
            detail="Application not found"
        )

    if get_application_config(application_id) is None:
        raise HTTPException(
            status_code=400,
            detail="Lifecycle management is not configured for this application"
        )

    return application


@router.get("/{application_id}/process-status")
def process_status(
    application_id: int,
    db: Session = Depends(get_db)
):
    get_managed_application(application_id, db)

    return {
        "application_id": application_id,
        "process_status": get_process_status(application_id)
    }


@router.post("/{application_id}/start")
def start_managed_application(
    application_id: int,
    db: Session = Depends(get_db)
):
    application = get_managed_application(application_id, db)

    if not application.is_active:
        raise HTTPException(
            status_code=400,
            detail="Activate the application before starting it"
        )

    try:
        command = get_start_command(application_id)

        config = get_application_config(application_id)

        result = start_application(
            application_id,
            command,
            config["working_directory"]
        )

        if result["status"] == "error":
            raise HTTPException(
                status_code=500,
                detail=result["message"]
            )

        if result["status"] == "started":
            health_result = wait_for_application_health(
                config["health_check_url"]
            )

            result["health"] = health_result

            if health_result["status"] != "healthy":
                result["status"] = "unhealthy"
                result["message"] = (
                    "Application process started, "
                    "but health verification failed"
                )

        return result

    except FileNotFoundError as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )


@router.post("/{application_id}/stop")
def stop_managed_application(
    application_id: int,
    db: Session = Depends(get_db)
):
    get_managed_application(application_id, db)

    return stop_application(application_id)


@router.post("/{application_id}/restart")
def restart_managed_application(
    application_id: int,
    db: Session = Depends(get_db)
):
    application = get_managed_application(application_id, db)

    if not application.is_active:
        raise HTTPException(
            status_code=400,
            detail="Activate the application before restarting it"
        )

    try:
        command = get_start_command(application_id)

        config = get_application_config(application_id)

        result = restart_application(
            application_id,
            command,
            config["working_directory"]
        )

        if result["status"] == "error":
            raise HTTPException(
                status_code=500,
                detail=result["start_result"]["message"]
            )

        return result

    except FileNotFoundError as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )
