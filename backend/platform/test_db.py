
import os

from sqlalchemy import text
from database import engine

print("Database:", os.getenv("DB_NAME"))
print("Username:", os.getenv("DB_USER"))
print("Password loaded:", bool(os.getenv("DB_PASSWORD")))

try:
    with engine.connect() as connection:
        result = connection.execute(
            text("SELECT current_database()")
        )
        print("Connected successfully!")
        print("Database:", result.scalar())

except Exception as error:
    print("Database connection failed:", error)
