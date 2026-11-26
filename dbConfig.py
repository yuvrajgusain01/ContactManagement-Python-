from sqlalchemy  import create_engine
from sqlalchemy.orm import sessionmaker

DATABASE_URL = 'postgresql://postgres:yuvraj123@localhost:5432/ContactManage'

engine = create_engine(DATABASE_URL)
session=sessionmaker(bind=engine,autoflush=False,autocommit=False)
