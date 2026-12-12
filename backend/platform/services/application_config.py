
from pathlib import Path


PROJECT_ROOT = Path(__file__).resolve().parents[3]


APPLICATION_CONFIG = {
    1: {
        "name": "Bike Showroom",

        "working_directory": (
            PROJECT_ROOT
            / "backend"
            / "applications"
            / "bike-showroom"
        ),

        "python_executable": (
            PROJECT_ROOT
            / "backend"
            / "applications"
            / "bike-showroom"
            / "venv"
            / "Scripts"
            / "python.exe"
        ),

        "port": 8001,
        "main_file": "main:app",
        "health_check_url": "http://127.0.0.1:8001/health",
        "host": "127.0.0.1"
    }
}


def get_application_config(application_id: int):
    """
    Get trusted configuration for an application.
    """
    return APPLICATION_CONFIG.get(application_id)


def get_start_command(application_id: int):
    """
    Build a startup command using trusted configuration.
    """

    config = get_application_config(application_id)

    if config is None:
        return None

    working_directory = config["working_directory"]
    python_executable = config["python_executable"]

    if not working_directory.is_dir():
        raise FileNotFoundError(
            f"Application directory not found: {working_directory}"
        )

    if not python_executable.is_file():
        raise FileNotFoundError(
            f"Python executable not found: {python_executable}"
        )

    return [
        str(python_executable),
        "-m",
        "uvicorn",
        config["main_file"],
        "--host",
        config["host"],
        "--port",
        str(config["port"])
    ]

def validate_application_config(application_id: int):
    """
    Validate whether an application has a trusted configuration.
    """

    config = get_application_config(application_id)

    if config is None:
        return {
            "valid": False,
            "message": "No trusted configuration found for this application"
        }

    try:
        get_start_command(application_id)

        return {
            "valid": True,
            "message": "Application configuration is valid"
        }

    except (FileNotFoundError, KeyError) as error:
        return {
            "valid": False,
            "message": str(error)
        }
