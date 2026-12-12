import time
import os
import json
import subprocess
from pathlib import Path
from typing import Dict
import socket

import psutil

from services.application_config import get_application_config
from services.application_config import (
    get_application_config,
    validate_application_config
)


processes: Dict[int, psutil.Process] = {}
process_metadata: Dict[int, dict] = {}
process_statuses: Dict[int, str] = {}

STATE_FILE = Path(__file__).resolve().parents[1] / "process_state.json"

def is_port_available(port: int):
    """
    Check whether a TCP port is available.
    """

    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
        try:
            sock.bind(("127.0.0.1", port))
            return True
        except OSError:
            return False



def load_process_state():
    if not STATE_FILE.exists():
        return {}

    try:
        with open(STATE_FILE, "r", encoding="utf-8") as file:
            return json.load(file)
    except (json.JSONDecodeError, OSError):
        return {}


def save_process_state():
    state = {}

    for application_id, status in process_statuses.items():
        entry = {"status": status}

        if status == "running" and application_id in process_metadata:
            entry.update(process_metadata[application_id])

        state[str(application_id)] = entry

    temporary_file = STATE_FILE.with_suffix(".tmp")

    with open(temporary_file, "w", encoding="utf-8") as file:
        json.dump(state, file, indent=4)

    temporary_file.replace(STATE_FILE)


def validate_process(application_id, details):
    config = get_application_config(application_id)

    if config is None:
        return None

    try:
        process = psutil.Process(details["pid"])

        if not process.is_running():
            return None

        if process.status() == psutil.STATUS_ZOMBIE:
            return None

        if abs(process.create_time() - details["create_time"]) > 0.01:
            return None

        if process.exe().lower() != details["executable"].lower():
            return None

        if Path(process.cwd()).resolve() != Path(
            str(config["working_directory"])
        ).resolve():
            return None

        command_line = process.cmdline()

        expected_port = str(config["port"])

        if (
            "uvicorn" not in command_line
            or config["main_file"] not in command_line
            or expected_port not in command_line
        ):
            return None

        return process

    except (
        psutil.NoSuchProcess,
        psutil.AccessDenied,
        psutil.ZombieProcess,
        KeyError,
        TypeError,
        OSError
    ):
        return None


def restore_process_state():
    saved_state = load_process_state()

    for application_id_text, details in saved_state.items():
        application_id = int(application_id_text)

        status = details.get("status", "stopped")

        if status != "running":
            process_statuses[application_id] = status
            continue

        process = validate_process(application_id, details)

        if process is None:
            process_statuses[application_id] = "crashed"
            continue

        processes[application_id] = process

        process_metadata[application_id] = {
            "pid": process.pid,
            "create_time": process.create_time(),
            "executable": process.exe()
        }

        process_statuses[application_id] = "running"

    save_process_state()


def get_process_status(application_id: int):
    status = process_statuses.get(application_id, "stopped")

    if status != "running":
        return status

    process = processes.get(application_id)

    if process is None:
        details = process_metadata.get(application_id)

        if details is None:
            process_statuses[application_id] = "crashed"
            save_process_state()
            return "crashed"

        process = validate_process(application_id, details)

        if process is None:
            process_statuses[application_id] = "crashed"
            process_metadata.pop(application_id, None)
            save_process_state()
            return "crashed"

        processes[application_id] = process

    if not process.is_running():
        processes.pop(application_id, None)
        process_metadata.pop(application_id, None)
        process_statuses[application_id] = "crashed"
        save_process_state()
        return "crashed"

    return "running"



def start_application(application_id, command, working_directory):
    status = get_process_status(application_id)

    if status == "running":
        return {
            "status": "already_running",
            "message": "Application is already running"
        }

    validation = validate_application_config(application_id)

    if not validation["valid"]:
        return {
            "status": "invalid_configuration",
            "message": validation["message"]
        }

    try:
        config = get_application_config(application_id)
        if not is_port_available(config["port"]):
            return {
                "status": "port_in_use",
                "message": (
                    f"Port {config['port']} is already occupied. "
                    "Application was not started."
                )
            }

        launcher = subprocess.Popen(
            command,
            cwd=working_directory,
            creationflags=(
                subprocess.CREATE_NEW_PROCESS_GROUP |
                subprocess.DETACHED_PROCESS
            ) if os.name == "nt" else 0
        )

        managed_process = None
        expected_directory = Path(working_directory).resolve()

        # Find the actual Uvicorn server process.
        for _ in range(50):
            try:
                launcher_process = psutil.Process(launcher.pid)

                for child in launcher_process.children(recursive=True):
                    try:
                        child_command = child.cmdline()

                        if (
                            "uvicorn" in child_command
                            and config["main_file"] in child_command
                            and str(config["port"]) in child_command
                            and Path(child.cwd()).resolve() == expected_directory
                        ):
                            managed_process = child
                            break

                    except (psutil.NoSuchProcess, psutil.AccessDenied):
                        continue

                if managed_process is not None:
                    break

            except psutil.NoSuchProcess:
                break

            time.sleep(0.2)

        if managed_process is None:
            raise RuntimeError(
                "Unable to identify the actual Uvicorn server process"
            )

        processes[application_id] = managed_process

        process_metadata[application_id] = {
            "pid": managed_process.pid,
            "create_time": managed_process.create_time(),
            "executable": managed_process.exe()
        }

        process_statuses[application_id] = "running"

        save_process_state()

        return {
            "status": "started",
            "process_id": managed_process.pid,
            "message": "Application started successfully"
        }

    except Exception as error:
        process_statuses[application_id] = "stopped"
        processes.pop(application_id, None)
        process_metadata.pop(application_id, None)
        save_process_state()

        return {
            "status": "error",
            "message": str(error)
        }


        managed_process = psutil.Process(process.pid)

        processes[application_id] = managed_process

        process_metadata[application_id] = {
            "pid": managed_process.pid,
            "create_time": managed_process.create_time(),
            "executable": managed_process.exe()
        }

        process_statuses[application_id] = "running"

        save_process_state()

        return {
            "status": "started",
            "process_id": process.pid,
            "message": "Application started successfully"
        }

    except Exception as error:
        process_statuses[application_id] = "stopped"
        save_process_state()

        return {
            "status": "error",
            "message": str(error)
        }


def stop_application(application_id):
    status = get_process_status(application_id)

    if status != "running":
        return {
            "status": "already_stopped",
            "message": (
                "Application previously crashed"
                if status == "crashed"
                else "Application is not running"
            )
        }

    process = processes.get(application_id)

    if process is None:
        return {
            "status": "error",
            "message": "Unable to access the managed process"
        }

    try:
        process.terminate()

        try:
            process.wait(timeout=10)
        except psutil.TimeoutExpired:
            process.kill()
            process.wait(timeout=5)

        processes.pop(application_id, None)
        process_metadata.pop(application_id, None)
        process_statuses[application_id] = "stopped"

        save_process_state()

        return {
            "status": "stopped",
            "message": "Application stopped successfully"
        }

    except psutil.NoSuchProcess:
        processes.pop(application_id, None)
        process_metadata.pop(application_id, None)
        process_statuses[application_id] = "crashed"

        save_process_state()

        return {
            "status": "already_stopped",
            "message": "Application exited unexpectedly"
        }

    except (psutil.AccessDenied, psutil.Error) as error:
        return {
            "status": "error",
            "message": str(error)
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


restore_process_state()
