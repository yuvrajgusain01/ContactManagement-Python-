from sqlalchemy.orm import declarative_base,relationship
from sqlalchemy import Column,Integer,String,ForeignKey

Base=declarative_base()

#Users
class User(Base):
    __tablename__ = 'users'
    userId=Column(Integer,primary_key=True,index=True)
    userName=Column(String,nullable=False)
    email=Column(String,nullable=False,unique=True)
    hash_password=Column(String,nullable=False)

    #for multiple contacts
    contacts=relationship("Contact",back_populates="owner",cascade="all,delete-orphan")

#Contact
class Contact(Base):
    __tablename__="contact"
    contactId=Column(Integer,primary_key=True,index=True)
    contactName=Column(String,nullable=False)
    email=Column(String,nullable=False,unique=True)
    phone=Column(String,nullable=False)
    address=Column(String)

    userId= Column(Integer,ForeignKey('users.userId'),nullable=False)

    owner=relationship("User",back_populates="contacts")
