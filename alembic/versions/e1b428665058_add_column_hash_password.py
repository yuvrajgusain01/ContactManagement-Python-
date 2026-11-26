"""add column hash_password

Revision ID: e1b428665058
Revises: 
Create Date: 2026-11-08 16:49:14.016170

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'e1b428665058'
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        'contact',
        sa.Column('userId', sa.Integer(), nullable=True)
    )

    op.create_foreign_key(
        'fk_contact_userId_users',
        'contact',
        'users',
        ['userId'],
        ['userId']
    )
    pass


def downgrade() -> None:
        op.drop_column('contact','hash_password')
