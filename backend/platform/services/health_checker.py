
import time
import httpx



def check_application_health(
    health_check_url: str,
    timeout: int = 2
):
    """
    Check whether an application health endpoint is responding.
    """

    try:
        response = httpx.get(
            health_check_url,
            timeout=timeout
        )

        if response.status_code == 200:
            return {
                "status": "healthy",
                "message": "Application is healthy"
            }

        return {
            "status": "unhealthy",
            "message": f"Health endpoint returned HTTP {response.status_code}"
        }

    except httpx.RequestError:
        return {
            "status": "unhealthy",
            "message": "Application health endpoint is not responding"
        }


def wait_for_application_health(
    health_check_url: str,
    max_wait: int = 30,
    interval: int = 2
):
    """
    Wait until the application becomes healthy or timeout occurs.
    """

    start_time = time.time()

    while time.time() - start_time < max_wait:

        result = check_application_health(health_check_url)

        if result["status"] == "healthy":
            return result

        time.sleep(interval)

    return {
        "status": "unhealthy",
        "message": "Application did not become healthy within the allowed time"
    }
