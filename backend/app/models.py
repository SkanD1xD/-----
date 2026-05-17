# from sqlalchemy import Column, Integer, String, DateTime, Boolean, ForeignKey, Float, Text
# from sqlalchemy.orm import relationship
# from datetime import datetime
# from .database import Base

# class User(Base):
#     __tablename__ = "users"
#     id = Column(Integer, primary_key=True)
#     email = Column(String, unique=True, index=True)
#     hashed_password = Column(String)
#     full_name = Column(String)
#     phone = Column(String)
#     role = Column(String, default="client")
#     is_active = Column(Boolean, default=True)
#     created_at = Column(DateTime, default=datetime.utcnow)

# class Trainer(Base):
#     __tablename__ = "trainers"
#     id = Column(Integer, primary_key=True)
#     user_id = Column(Integer, ForeignKey("users.id"))
#     specialization = Column(String)
#     bio = Column(Text)

# class Class(Base):
#     __tablename__ = "classes"
#     id = Column(Integer, primary_key=True)
#     title = Column(String)
#     description = Column(Text)
#     trainer_id = Column(Integer, ForeignKey("trainers.id"))
#     datetime = Column(DateTime)
#     duration_minutes = Column(Integer)
#     max_capacity = Column(Integer)
#     current_bookings = Column(Integer, default=0)
#     price = Column(Float)

# class Booking(Base):
#     __tablename__ = "bookings"
#     id = Column(Integer, primary_key=True)
#     user_id = Column(Integer, ForeignKey("users.id"))
#     class_id = Column(Integer, ForeignKey("classes.id"))
#     status = Column(String, default="confirmed")
#     booked_at = Column(DateTime, default=datetime.utcnow)

# class Payment(Base):
#     __tablename__ = "payments"
#     id = Column(Integer, primary_key=True)
#     user_id = Column(Integer, ForeignKey("users.id"))
#     amount = Column(Float)
#     status = Column(String)
#     payment_method = Column(String)
#     created_at = Column(DateTime, default=datetime.utcnow)
from sqlalchemy import Column, Integer, String, DateTime, Boolean, ForeignKey, Float, Text
from sqlalchemy.orm import relationship
from datetime import datetime
from .database import Base

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    full_name = Column(String)
    phone = Column(String)
    role = Column(String, default="client")
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    bookings = relationship("Booking", back_populates="user")

class Trainer(Base):
    __tablename__ = "trainers"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    specialization = Column(String)
    bio = Column(Text)
    user = relationship("User")

class Class(Base):
    __tablename__ = "classes"
    id = Column(Integer, primary_key=True)
    title = Column(String)
    description = Column(Text)
    trainer_id = Column(Integer, ForeignKey("trainers.id"))
    datetime = Column(DateTime)
    duration_minutes = Column(Integer)
    max_capacity = Column(Integer)
    current_bookings = Column(Integer, default=0)
    price = Column(Float)
    trainer = relationship("Trainer")
    bookings = relationship("Booking", back_populates="class_obj")

class Booking(Base):
    __tablename__ = "bookings"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    class_id = Column(Integer, ForeignKey("classes.id"))
    status = Column(String, default="confirmed")
    booked_at = Column(DateTime, default=datetime.utcnow)
    user = relationship("User", back_populates="bookings")
    class_obj = relationship("Class", back_populates="bookings")

class Payment(Base):
    __tablename__ = "payments"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    amount = Column(Float)
    status = Column(String)
    payment_method = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)