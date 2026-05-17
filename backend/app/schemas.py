# from pydantic import BaseModel
# from datetime import datetime
# from typing import Optional

# class UserCreate(BaseModel):
#     email: str
#     password: str
#     full_name: str
#     phone: str

# class UserLogin(BaseModel):
#     email: str
#     password: str

# class ClassCreate(BaseModel):
#     title: str
#     description: str
#     trainer_id: int
#     datetime: datetime
#     duration_minutes: int
#     max_capacity: int
#     price: float

# class ClassOut(BaseModel):
#     id: int
#     title: str
#     description: str
#     datetime: datetime
#     duration_minutes: int
#     current_bookings: int
#     max_capacity: int
#     price: float
#     trainer_id: int

# class BookingOut(BaseModel):
#     id: int
#     class_id: int
#     status: str
#     booked_at: datetime
from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class UserCreate(BaseModel):
    email: str
    password: str
    full_name: str
    phone: str

class UserLogin(BaseModel):
    email: str
    password: str

class ClassCreate(BaseModel):
    title: str
    description: str
    trainer_id: int
    datetime: datetime
    duration_minutes: int
    max_capacity: int
    price: float

class ClassOut(BaseModel):
    id: int
    title: str
    description: str
    datetime: datetime
    duration_minutes: int
    current_bookings: int
    max_capacity: int
    price: float
    trainer_id: int

class BookingOut(BaseModel):
    id: int
    class_id: int
    status: str
    booked_at: datetime