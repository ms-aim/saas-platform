
from sqlalchemy import Column, Integer, String, Boolean, DateTime
from sqlalchemy.sql import func

from database import Base


class Application(Base):
    __tablename__ = "applications"

    id = Column(Integer, primary_key=True, index=True)

    name = Column(String(100), nullable=False, unique=True)

    slug = Column(String(100), nullable=False, unique=True)

    backend_url = Column(String(255), nullable=True)

    description = Column(String(500), nullable=True)

    is_active = Column(Boolean, default=True)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )

    # Soft delete fields
    is_deleted = Column(
        Boolean,
        default=False,
        nullable=False,
        server_default="false"
    )

    deleted_at = Column(
        DateTime(timezone=True),
        nullable=True
    )
