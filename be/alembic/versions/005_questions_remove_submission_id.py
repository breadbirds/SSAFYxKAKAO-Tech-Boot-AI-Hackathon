"""questions: remove submission_id, make standalone board

Revision ID: 005
Revises: 004
Create Date: 2026-05-12 01:00:00.000000

"""
from typing import Sequence, Union

from alembic import op

revision: str = "005"
down_revision: Union[str, None] = "004"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.drop_index("ix_questions_submission_id", table_name="questions")
    op.drop_column("questions", "submission_id")


def downgrade() -> None:
    import sqlalchemy as sa
    op.add_column("questions", sa.Column("submission_id", sa.Integer(), nullable=True))
    op.create_index("ix_questions_submission_id", "questions", ["submission_id"])
