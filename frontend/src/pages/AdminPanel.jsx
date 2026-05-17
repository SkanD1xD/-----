import React, { useState, useEffect } from "react";
import { classesAPI, adminAPI } from "../api/client";
import { useAuth } from "../hooks/useAuth";
import { useNavigate } from "react-router-dom";

export default function AdminPanel() {
  const [stats, setStats] = useState({
    total_users: 0,
    total_bookings: 0,
    total_classes: 0,
  });
  const [users, setUsers] = useState([]);
  const [newClass, setNewClass] = useState({
    title: "",
    description: "",
    trainer_id: 1,
    datetime: "",
    duration_minutes: 60,
    max_capacity: 10,
    price: 500,
  });
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user || (user.role !== "admin" && user.role !== "trainer")) {
      navigate("/schedule");
      return;
    }
    loadStats();
    if (user.role === "admin") {
      loadUsers();
    }
  }, [user]);

  const loadStats = async () => {
    try {
      const response = await adminAPI.getStats();
      setStats(response.data);
    } catch (error) {
      console.error("Ошибка загрузки статистики:", error);
    }
  };

  const loadUsers = async () => {
    try {
      const response = await adminAPI.getUsers();
      setUsers(response.data);
    } catch (error) {
      console.error("Ошибка загрузки пользователей:", error);
    }
  };

  const handleCreateClass = async (e) => {
    e.preventDefault();
    try {
      await classesAPI.create(newClass);
      alert("Занятие создано!");
      setNewClass({
        title: "",
        description: "",
        trainer_id: 1,
        datetime: "",
        duration_minutes: 60,
        max_capacity: 10,
        price: 500,
      });
    } catch (error) {
      alert(
        "Ошибка создания: " +
          (error.response?.data?.detail || "Неизвестная ошибка"),
      );
    }
  };

  const handleChange = (e) => {
    setNewClass({ ...newClass, [e.target.name]: e.target.value });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800">
            🎛️ Админ-панель SportHub
          </h1>
          <button
            onClick={() => navigate("/schedule")}
            className="text-blue-600 hover:text-blue-700"
          >
            ← Расписание
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Статистика */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-md">
            <div className="text-3xl mb-2">👥</div>
            <div className="text-2xl font-bold">{stats.total_users}</div>
            <div className="text-gray-500">Пользователей</div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-md">
            <div className="text-3xl mb-2">📅</div>
            <div className="text-2xl font-bold">{stats.total_bookings}</div>
            <div className="text-gray-500">Записей</div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-md">
            <div className="text-3xl mb-2">🏋️</div>
            <div className="text-2xl font-bold">{stats.total_classes}</div>
            <div className="text-gray-500">Занятий</div>
          </div>
        </div>

        {/* Создание занятия */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <h2 className="text-xl font-bold mb-4">➕ Создать занятие</h2>
          <form
            onSubmit={handleCreateClass}
            className="grid md:grid-cols-2 gap-4"
          >
            <input
              type="text"
              name="title"
              value={newClass.title}
              onChange={handleChange}
              placeholder="Название"
              required
              className="px-4 py-2 border rounded-lg"
            />
            <input
              type="text"
              name="description"
              value={newClass.description}
              onChange={handleChange}
              placeholder="Описание"
              required
              className="px-4 py-2 border rounded-lg"
            />
            <input
              type="datetime-local"
              name="datetime"
              value={newClass.datetime}
              onChange={handleChange}
              required
              className="px-4 py-2 border rounded-lg"
            />
            <input
              type="number"
              name="max_capacity"
              value={newClass.max_capacity}
              onChange={handleChange}
              placeholder="Макс. участников"
              required
              className="px-4 py-2 border rounded-lg"
            />
            <input
              type="number"
              name="price"
              value={newClass.price}
              onChange={handleChange}
              placeholder="Цена"
              required
              className="px-4 py-2 border rounded-lg"
            />
            <button
              type="submit"
              className="bg-green-600 text-white py-2 rounded-lg hover:bg-green-700"
            >
              Создать занятие
            </button>
          </form>
        </div>

        {/* Список пользователей (только для админа) */}
        {user?.role === "admin" && (
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-xl font-bold mb-4">👥 Пользователи</h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left">ID</th>
                    <th className="px-4 py-2 text-left">Email</th>
                    <th className="px-4 py-2 text-left">Имя</th>
                    <th className="px-4 py-2 text-left">Роль</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id} className="border-t">
                      <td className="px-4 py-2">{u.id}</td>
                      <td className="px-4 py-2">{u.email}</td>
                      <td className="px-4 py-2">{u.full_name}</td>
                      <td className="px-4 py-2">
                        <span
                          className={`px-2 py-1 rounded-full text-xs ${
                            u.role === "admin"
                              ? "bg-purple-100 text-purple-700"
                              : u.role === "trainer"
                                ? "bg-green-100 text-green-700"
                                : "bg-blue-100 text-blue-700"
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
