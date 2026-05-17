from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from datetime import datetime
from typing import List
from .database import engine, get_db
from . import models, schemas, auth

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="SportHub API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# АВТОРИЗАЦИЯ
@app.post("/api/auth/register")
def register(user: schemas.UserCreate, db: Session = Depends(get_db)):
    existing = db.query(models.User).filter(models.User.email == user.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed = auth.get_password_hash(user.password)
    db_user = models.User(
        email=user.email,
        hashed_password=hashed,
        full_name=user.full_name,
        phone=user.phone,
        role="client"
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    token = auth.create_access_token({"sub": str(db_user.id)})
    return {
        "access_token": token, 
        "token_type": "bearer", 
        "user_id": db_user.id, 
        "role": db_user.role,
        "full_name": db_user.full_name
    }

@app.post("/api/auth/login")
def login(login_data: schemas.UserLogin, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == login_data.email).first()
    if not user or not auth.verify_password(login_data.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    token = auth.create_access_token({"sub": str(user.id)})
    return {
        "access_token": token, 
        "token_type": "bearer", 
        "user_id": user.id, 
        "role": user.role,
        "full_name": user.full_name
    }

# ЗАНЯТИЯ
@app.get("/api/classes", response_model=List[schemas.ClassOut])
def get_classes(db: Session = Depends(get_db)):
    return db.query(models.Class).filter(models.Class.datetime > datetime.utcnow()).order_by(models.Class.datetime).all()

@app.post("/api/classes")
def create_class(class_data: schemas.ClassCreate, current_user=Depends(auth.get_current_user), db: Session = Depends(get_db)):
    if current_user.role not in ["admin", "trainer"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    new_class = models.Class(**class_data.dict())
    db.add(new_class)
    db.commit()
    db.refresh(new_class)
    return new_class

# ЗАПИСЬ
@app.post("/api/bookings/{class_id}")
def book_class(class_id: int, current_user=Depends(auth.get_current_user), db: Session = Depends(get_db)):
    class_obj = db.query(models.Class).filter(models.Class.id == class_id).first()
    if not class_obj:
        raise HTTPException(status_code=404, detail="Class not found")
    if class_obj.current_bookings >= class_obj.max_capacity:
        raise HTTPException(status_code=400, detail="No available spots")
    
    existing = db.query(models.Booking).filter(
        models.Booking.user_id == current_user.id, 
        models.Booking.class_id == class_id
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="Already booked")
    
    booking = models.Booking(user_id=current_user.id, class_id=class_id)
    class_obj.current_bookings += 1
    db.add(booking)
    db.commit()
    return {"message": "Booked successfully"}

@app.delete("/api/bookings/{booking_id}")
def cancel_booking(booking_id: int, current_user=Depends(auth.get_current_user), db: Session = Depends(get_db)):
    booking = db.query(models.Booking).filter(models.Booking.id == booking_id).first()
    if not booking or booking.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Booking not found")
    
    class_obj = db.query(models.Class).filter(models.Class.id == booking.class_id).first()
    if class_obj:
        class_obj.current_bookings -= 1
    
    db.delete(booking)
    db.commit()
    return {"message": "Cancelled successfully"}

@app.get("/api/my-bookings")
def my_bookings(current_user=Depends(auth.get_current_user), db: Session = Depends(get_db)):
    bookings = db.query(models.Booking).filter(models.Booking.user_id == current_user.id).all()
    result = []
    for booking in bookings:
        class_obj = db.query(models.Class).filter(models.Class.id == booking.class_id).first()
        result.append({
            "id": booking.id,
            "class_id": booking.class_id,
            "status": booking.status,
            "booked_at": booking.booked_at,
            "class_title": class_obj.title if class_obj else "Unknown",
            "class_datetime": class_obj.datetime if class_obj else None
        })
    return result

# ПОЛЬЗОВАТЕЛИ (для админа)
@app.get("/api/users")
def get_users(current_user=Depends(auth.get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")
    return db.query(models.User).all()

# СТАТИСТИКА
@app.get("/api/stats")
def get_stats(current_user=Depends(auth.get_current_user), db: Session = Depends(get_db)):
    if current_user.role not in ["admin", "trainer"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    total_users = db.query(models.User).count()
    total_bookings = db.query(models.Booking).count()
    total_classes = db.query(models.Class).count()
    
    return {
        "total_users": total_users,
        "total_bookings": total_bookings,
        "total_classes": total_classes
    }