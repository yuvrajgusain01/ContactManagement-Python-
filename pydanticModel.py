from pydantic import BaseModel, EmailStr, Field
from typing import Annotated


class RegisterUser(BaseModel):
    #user register
    username: Annotated[str,Field(min_length=3, max_length=20)]
    email: EmailStr
    password:str=Field(min_length=8, max_length=20)


class LoginUser(BaseModel):
    #user login
    email: EmailStr
    password: str

class Details(BaseModel):
    contactName: Annotated[str,Field(min_length=5, max_length=20)]
    email: EmailStr
    phone: str = Field(pattern=r"^[6-9]\d{9}$")
    address: str | None = Field(
        default=None,
        min_length=5,
        max_length=100
    )