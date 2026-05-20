"""add youtube_url and github_url to submissions

Revision ID: 006
Revises: 005
Create Date: 2026-05-12 02:00:00.000000

"""
from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "006"
down_revision: Union[str, None] = "005"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column("submissions", sa.Column("youtube_url", sa.String(500), nullable=True))
    op.add_column("submissions", sa.Column("github_url", sa.String(500), nullable=True))


def downgrade() -> None:
    op.drop_column("submissions", "github_url")
    op.drop_column("submissions", "youtube_url")
