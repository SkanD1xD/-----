import React, { useState, useEffect } from "react";
import { classesAPI } from "../api/client";
import { useAuth } from "../hooks/useAuth";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { useNavigate } from "react-router-dom";

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    loadBookings();
  }, [user]);

  const loadBookings = async () => {
    try {
      const response = await classesAPI.myBookings();
      setBookings(response.data);
    } catch (error) {
      console.error("Ошибка загрузки:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (bookingId) => {
    if (confirm("Отменить запись?")) {
      try {
        await classesAPI.cancel(bookingId);
        alert("Запись отменена");
        loadBookings();
      } catch (error) {
        alert("Ошибка отмены");
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Загрузка...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800">🏋️ SportHub</h1>
          <button
            onClick={() => navigate("/schedule")}
            className="text-blue-600 hover:text-blue-700"
          >
            ← Назад к расписанию
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">📋 Мои записи</h2>

        {bookings.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center">
            <p className="text-gray-500 mb-4">У вас нет активных записей</p>
            <button
              onClick={() => navigate("/schedule")}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg"
            >
              Посмотреть расписание
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map((booking) => (
              <div
                key={booking.id}
                className="bg-white rounded-xl shadow-md p-5 flex justify-between items-center"
              >
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">
                    {booking.class_title}
                  </h3>
                  <p className="text-gray-500 text-sm mt-1">
                    📅{" "}
                    {booking.class_datetime &&
                      format(
                        new Date(booking.class_datetime),
                        "d MMMM, HH:mm",
                        { locale: ru },
                      )}
                  </p>
                  <p className="text-xs text-gray-400 mt-2">
                    Записано:{" "}
                    {format(new Date(booking.booked_at), "dd.MM.yyyy")}
                  </p>
                </div>
                <button
                  onClick={() => handleCancel(booking.id)}
                  className="text-red-600 hover:text-red-700 font-medium"
                >
                  Отменить
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
