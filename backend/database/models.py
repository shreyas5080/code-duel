from datetime import datetime
from uuid import UUID

from sqlalchemy import CheckConstraint, DateTime, JSON, String, Uuid, func, text
from sqlalchemy.ext.mutable import MutableList
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class Base(DeclarativeBase):
    pass


class Profile(Base):
    __tablename__ = "profiles"
    __table_args__ = (
        CheckConstraint("elo >= 0", name="ck_profiles_elo_nonnegative"),
        CheckConstraint("streak_days >= 0", name="ck_profiles_streak_nonnegative"),
    )

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    auth_user_id: Mapped[UUID] = mapped_column(Uuid(as_uuid=True), unique=True, nullable=False)
    username: Mapped[str | None] = mapped_column(String(32), unique=True)
    elo: Mapped[int] = mapped_column(default=800, server_default=text("800"), nullable=False)
    rank_title: Mapped[str] = mapped_column(
        String(32),
        default="Class C",
        server_default=text("'Class C'"),
        nullable=False,
    )
    custom_title: Mapped[str | None] = mapped_column(String(64))
    streak_days: Mapped[int] = mapped_column(default=0, server_default=text("0"), nullable=False)
    achievements: Mapped[list[str]] = mapped_column(
        MutableList.as_mutable(JSON),
        default=list,
        server_default=text("'[]'"),
        nullable=False,
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )
