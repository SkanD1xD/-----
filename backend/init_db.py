from app.database import SessionLocal, engine
from app.models import Base, User, Trainer, Class
from app.auth import get_password_hash
from datetime import datetime, timedelta

print("Создание таблиц...")
Base.metadata.create_all(bind=engine)
print("Таблицы созданы!")

db = SessionLocal()

# Создаем админа
admin = db.query(User).filter(User.email == "admin@sporthub.ru").first()
if not admin:
    admin = User(
        email="admin@sporthub.ru",
        hashed_password=get_password_hash("admin123"),
        full_name="Администратор",
        phone="+70000000000",
        role="admin"
    )
    db.add(admin)
    db.commit()
    print("Админ создан: admin@sporthub.ru / admin123")

# Создаем тренера
trainer_user = db.query(User).filter(User.email == "trainer@sporthub.ru").first()
if not trainer_user:
    trainer_user = User(
        email="trainer@sporthub.ru",
        hashed_password=get_password_hash("trainer123"),
        full_name="Анна Иванова",
        phone="+71111111111",
        role="trainer"
    )
    db.add(trainer_user)
    db.commit()
    
    trainer = Trainer(
        user_id=trainer_user.id,
        specialization="Йога, Пилатес",
        bio="Опытный тренер с 5-летним стажем"
    )
    db.add(trainer)
    db.commit()
    print("Тренер создан: trainer@sporthub.ru / trainer123")

# Создаем тестовые занятия
now = datetime.now()
classes_data = [
    ("Йога", "Расслабляющая йога для всех уровней", 500, 10),
    ("Пилатес", "Укрепление мышц кора", 600, 8),
    ("Кроссфит", "Интенсивная тренировка", 700, 12),
    ("Зумба", "Танцевальная фитнес-тренировка", 550, 15),
    ("Стретчинг", "Растяжка и гибкость", 450, 10)
]

for i, (name, desc, price, capacity) in enumerate(classes_data):
    existing = db.query(Class).filter(Class.title == name).first()
    if not existing:
        class_time = now + timedelta(days=i+1, hours=10)
        new_class = Class(
            title=name,
            description=desc,
            trainer_id=1,
            datetime=class_time,
            duration_minutes=60,
            max_capacity=capacity,
            current_bookings=0,
            price=price
        )
        db.add(new_class)
        print(f"Занятие создано: {name}")

db.commit()
db.close()

print("\n✅ База данных успешно инициализирована!")
print("\n📝 Тестовые аккаунты:")
print("   Админ: admin@sporthub.ru / admin123")
print("   Тренер: trainer@sporthub.ru / trainer123")