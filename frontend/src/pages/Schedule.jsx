import React, { useState, useEffect } from "react";
import { classesAPI } from "../api/client";
import { useAuth } from "../hooks/useAuth";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { useNavigate } from "react-router-dom";

export default function Schedule() {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadClasses();
  }, []);

  const loadClasses = async () => {
    try {
      const response = await classesAPI.getAll();
      setClasses(response.data);
    } catch (error) {
      console.error("Ошибка загрузки:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleBooking = async (classId) => {
    if (!user) {
      navigate("/login");
      return;
    }
    try {
      await classesAPI.book(classId);
      alert("✅ Вы успешно записаны на занятие!");
      loadClasses(); // Обновляем список
    } catch (error) {
      alert(error.response?.data?.detail || "❌ Ошибка записи");
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Загрузка...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Шапка */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800">🏋️ SportHub</h1>
          <div className="flex gap-4 items-center">
            {user ? (
              <>
                <span className="text-gray-600">👋 {user.full_name}</span>
                <button
                  onClick={() => navigate("/my-bookings")}
                  className="text-blue-600 hover:text-blue-700"
                >
                  Мои записи
                </button>
                {user.role === "admin" && (
                  <button
                    onClick={() => navigate("/admin")}
                    className="bg-purple-600 text-white px-3 py-1 rounded-lg text-sm"
                  >
                    Админ-панель
                  </button>
                )}
                <button
                  onClick={handleLogout}
                  className="text-red-600 hover:text-red-700"
                >
                  Выйти
                </button>
              </>
            ) : (
              <button
                onClick={() => navigate("/login")}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg"
              >
                Войти
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Расписание */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">
          📅 Расписание занятий
        </h2>

        {classes.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl">
            <p className="text-gray-500">Нет доступных занятий</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {classes.map((classItem) => (
              <div
                key={classItem.id}
                className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition"
              >
                <div className="p-5">
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="text-xl font-semibold text-gray-800">
                      {classItem.title}
                    </h3>
                    <span
                      className={`text-sm px-2 py-1 rounded-full ${
                        classItem.current_bookings >= classItem.max_capacity
                          ? "bg-red-100 text-red-700"
                          : "bg-green-100 text-green-700"
                      }`}
                    >
                      {classItem.current_bookings}/{classItem.max_capacity}
                    </span>
                  </div>

                  <p className="text-gray-500 text-sm mb-4">
                    {classItem.description}
                  </p>

                  <div className="space-y-2 text-sm text-gray-600 mb-4">
                    <div className="flex items-center gap-2">
                      <span>🕒</span>
                      <span>
                        {format(new Date(classItem.datetime), "d MMMM, HH:mm", {
                          locale: ru,
                        })}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span>💰</span>
                      <span className="font-semibold text-blue-600">
                        {classItem.price} ₽
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleBooking(classItem.id)}
                    disabled={
                      classItem.current_bookings >= classItem.max_capacity
                    }
                    className={`w-full py-2 rounded-lg font-semibold transition ${
                      classItem.current_bookings >= classItem.max_capacity
                        ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                        : "bg-blue-600 text-white hover:bg-blue-700"
                    }`}
                  >
                    {classItem.current_bookings >= classItem.max_capacity
                      ? "Мест нет"
                      : user
                        ? "Записаться"
                        : "Войти чтобы записаться"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
