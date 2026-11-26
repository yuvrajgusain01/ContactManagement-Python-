from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from pydanticModel import Details,RegisterUser,LoginUser
import databaseModel
from dbConfig import session, engine
from authUtils import hash_password,verify_password
from auth import create_access_token,verify_access_token, oauth2_scheme
from fastapi.middleware.cors import CORSMiddleware
app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

databaseModel.Base.metadata.create_all(bind=engine)

def get_db():
    db = session()
    try:
        yield db
    finally:
        db.close()

def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db)
):

    # Verify JWT and extract user ID
    user_id = verify_access_token(token)

    # Find user in database
    try:
        user = db.query(databaseModel.User).filter(
            databaseModel.User.userId == int(user_id)
        ).first()

    except (ValueError, TypeError):
        raise HTTPException(
            status_code=401,
            detail="Invalid token"
        )

    # Check whether user exists
    if user is None:
        raise HTTPException(
            status_code=401,
            detail="User not found",
            headers={"WWW-Authenticate": "Bearer"}
        )

    return user



@app.post("/register", status_code=201)
def register_user(details: RegisterUser,db: Session = Depends(get_db)):

    existing_user = db.query(databaseModel.User).filter(databaseModel.User.email == details.email).first()

    if existing_user:
        raise HTTPException(status_code=409,detail="Email already exists")

    hashed_password=hash_password(details.password)

    new_user = databaseModel.User(userName=details.username,email=details.email,hash_password=hashed_password)

    db.add(new_user)
    try:
        db.commit()
        db.refresh(new_user)

        return {
            "message": "User registered successfully",
            "userId": new_user.userId,
            "username": new_user.userName,
            "email": new_user.email
        }

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Email already registered"
        )

@app.post("/login")
def login_user(details: LoginUser, db: Session = Depends(get_db)):

    # Find user using email
    user = db.query(databaseModel.User).filter(
        databaseModel.User.email == details.email
    ).first()

    # Check if user exists
    if not user:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    # Verify password
    if not verify_password(details.password, user.hash_password):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )
    # Generate JWT token
    access_token = create_access_token(
        data={"sub": str(user.userId)}
    )
    return {
        "access_token": access_token,
        "token_type": "bearer"
    }

@app.get("/contacts")
def get_all_contacts(
    db: Session = Depends(get_db),
    current_user: databaseModel.User = Depends(get_current_user)
):
    return db.query(databaseModel.Contact).filter(
        databaseModel.Contact.userId == current_user.userId
    ).all()

@app.get("/contacts/{contact_id}")
def get_contact_by_id(
    contact_id: int,
    db: Session = Depends(get_db),
    current_user: databaseModel.User = Depends(get_current_user)
):

    db_contact = db.query(databaseModel.Contact).filter(
        databaseModel.Contact.contactId == contact_id,
        databaseModel.Contact.userId == current_user.userId
    ).first()

    if not db_contact:
        raise HTTPException(
            status_code=404,
            detail="Contact not found"
        )

    return db_contact

@app.post("/contact", status_code=201)
def create_contact(
    details: Details,
    db: Session = Depends(get_db),
    current_user: databaseModel.User = Depends(get_current_user)
):

    new_contact = databaseModel.Contact(
        **details.model_dump(),
        userId=current_user.userId
    )

    db.add(new_contact)

    try:
        db.commit()
        db.refresh(new_contact)
        return new_contact

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Email already exists"
        )


@app.put("/contact/{contact_id}")
def update_contact(
    contact_id: int,
    details: Details,
    db: Session = Depends(get_db),
    current_user: databaseModel.User = Depends(get_current_user)
):

    db_contact = db.query(databaseModel.Contact).filter(
        databaseModel.Contact.contactId == contact_id,
        databaseModel.Contact.userId == current_user.userId
    ).first()

    if not db_contact:
        raise HTTPException(
            status_code=404,
            detail="Contact not found"
        )

    for key, value in details.model_dump().items():
        setattr(db_contact, key, value)

    try:
        db.commit()
        db.refresh(db_contact)
        return db_contact

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Email already exists"
        )

@app.delete("/contact/{contact_id}")
def delete_contact(
    contact_id: int,
    db: Session = Depends(get_db),
    current_user: databaseModel.User = Depends(get_current_user)
):

    db_contact = db.query(databaseModel.Contact).filter(
        databaseModel.Contact.contactId == contact_id,
        databaseModel.Contact.userId == current_user.userId
    ).first()

    if not db_contact:
        raise HTTPException(
            status_code=404,
            detail="Contact not found"
        )

    db.delete(db_contact)
    db.commit()

    return {
        "message": "Contact deleted successfully"
    }