
import subprocess
from typing import Dict

running_processes: Dict[int, subprocess.Popen] = {}
process_statuses: Dict[int, str] = {}


def get_process_status(application_id: int):
    process = running_processes.get(application_id)

    if process is None:
        return process_statuses.get(application_id, "stopped")

    if process.poll() is None:
        process_statuses[application_id] = "running"
        return "running"

    process_statuses[application_id] = "crashed"
    running_processes.pop(application_id, None)

    return "crashed"


def start_application(application_id, command, working_directory):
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
        process_statuses[application_id] = "running"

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


def stop_application(application_id):
    process = running_processes.get(application_id)

    if process is None:
        status = get_process_status(application_id)

        return {
            "status": "already_stopped",
            "message": (
                "Application previously crashed"
                if status == "crashed"
                else "Application is not running"
            )
        }

    if process.poll() is not None:
        running_processes.pop(application_id, None)
        process_statuses[application_id] = "crashed"

        return {
            "status": "already_stopped",
            "message": "Application crashed unexpectedly"
        }

    try:
        process.terminate()
        process.wait(timeout=10)

        running_processes.pop(application_id, None)
        process_statuses[application_id] = "stopped"

        return {
            "status": "stopped",
            "message": "Application stopped successfully"
        }

    except subprocess.TimeoutExpired:
        process.kill()
        process.wait()

        running_processes.pop(application_id, None)
        process_statuses[application_id] = "stopped"

        return {
            "status": "stopped",
            "message": "Application was forcefully stopped"
        }


def restart_application(application_id, command, working_directory):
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
