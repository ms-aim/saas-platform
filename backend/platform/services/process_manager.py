
import subprocess
from pathlib import Path
from typing import Dict


# Store running application processes
running_processes: Dict[int, subprocess.Popen] = {}


def get_process_status(application_id: int):
    """
    Check whether an application process is running.
    """

    process = running_processes.get(application_id)

    if process is None:
        return "stopped"

    if process.poll() is None:
        return "running"

    # Remove completed process from memory
    running_processes.pop(application_id, None)

    return "stopped"


def start_application(
    application_id: int,
    command: list[str],
    working_directory: str | Path
):
    """
    Start an independent application process.
    """

    status = get_process_status(application_id)

    if status == "running":
        return {
            "status": "already_running",
            "message": "Application is already running"
        }

    try:
        process = subprocess.Popen(
            command,
            cwd=working_directory
        )

        running_processes[application_id] = process

        return {
            "status": "started",
            "process_id": process.pid,
            "message": "Application started successfully"
        }

    except Exception as error:
        return {
            "status": "error",
            "message": str(error)
        }


def stop_application(application_id: int):
    """
    Stop an independent application process.
    """

    process = running_processes.get(application_id)

    if process is None or process.poll() is not None:
        running_processes.pop(application_id, None)

        return {
            "status": "already_stopped",
            "message": "Application is not running"
        }

    try:
        process.terminate()
        process.wait(timeout=10)

        running_processes.pop(application_id, None)

        return {
            "status": "stopped",
            "message": "Application stopped successfully"
        }

    except subprocess.TimeoutExpired:
        process.kill()
        process.wait()

        running_processes.pop(application_id, None)

        return {
            "status": "stopped",
            "message": "Application was forcefully stopped"
        }


def restart_application(
    application_id: int,
    command: list[str],
    working_directory: str | Path
):
    """
    Restart an independent application process.
    """

    stop_result = stop_application(application_id)

    if stop_result["status"] not in ["stopped", "already_stopped"]:
        return stop_result

    start_result = start_application(
        application_id,
        command,
        working_directory
    )

    return {
        "status": start_result["status"],
        "stop_result": stop_result,
        "start_result": start_result,
        "message": "Application restart operation completed"
    }
