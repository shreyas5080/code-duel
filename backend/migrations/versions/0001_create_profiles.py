"""Create the initial player profile table.

Revision ID: 0001_create_profiles
Revises:
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0001_create_profiles"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "profiles",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("auth_user_id", sa.Uuid(), nullable=False),
        sa.Column("username", sa.String(length=32), nullable=True),
        sa.Column("elo", sa.Integer(), server_default=sa.text("800"), nullable=False),
        sa.Column(
            "rank_title",
            sa.String(length=32),
            server_default=sa.text("'Class C'"),
            nullable=False,
        ),
        sa.Column("custom_title", sa.String(length=64), nullable=True),
        sa.Column("streak_days", sa.Integer(), server_default=sa.text("0"), nullable=False),
        sa.Column("achievements", sa.JSON(), server_default=sa.text("'[]'"), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.func.now(),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.func.now(),
            nullable=False,
        ),
        sa.CheckConstraint("elo >= 0", name="ck_profiles_elo_nonnegative"),
        sa.CheckConstraint("streak_days >= 0", name="ck_profiles_streak_nonnegative"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("auth_user_id"),
        sa.UniqueConstraint("username"),
    )


def downgrade() -> None:
    op.drop_table("profiles")
