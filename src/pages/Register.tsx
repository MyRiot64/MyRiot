import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { getCsrfToken } from '../api';

const Register = () => {
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [firstName, setFirstName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [password, setPassword] = useState('');
  const [avatar, setAvatar] = useState<File | null>(null); // 🔑 nowy stan dla avatara
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');

    try {
      await getCsrfToken();

      const formData = new FormData();
      formData.append('email', email);
      formData.append('username', username);
      formData.append('firstName', firstName);
      formData.append('birthDate', birthDate);
      formData.append('password', password);
      if (avatar) {
        formData.append('avatar', avatar); // 👈 multer odczyta `req.file`
      }

      const response = await api.post('/auth/register', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setMessage(response.data.message);
      navigate('/login');
    } catch (error: any) {
      setMessage(error.response?.data?.message || 'Wystąpił błąd podczas rejestracji.');
    }
  };

  return (
    <div className="flex justify-center items-center h-screen bg-gray-100">
      <div className="w-full max-w-md p-8 space-y-4 bg-white rounded shadow-md">
        <h2 className="text-2xl font-bold text-center">Rejestracja</h2>
        {message && <p className="text-center text-red-500">{message}</p>}
        <form onSubmit={handleSubmit} className="space-y-4" encType="multipart/form-data">
          <div>
            <label className="block text-sm font-medium text-gray-700">Nazwa użytkownika</label>
            <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} className="w-full px-3 py-2 mt-1 border rounded" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Imię</label>
            <input type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} className="w-full px-3 py-2 mt-1 border rounded" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Data urodzenia</label>
            <input type="date" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} className="w-full px-3 py-2 mt-1 border rounded" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3 py-2 mt-1 border rounded" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Hasło</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-3 py-2 mt-1 border rounded" required />
          </div>
          {/* 🔑 Avatar upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Avatar (opcjonalny)</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setAvatar(e.target.files?.[0] || null)}
              className="w-full px-3 py-2 mt-1 border rounded"
            />
          </div>
          <button type="submit" className="w-full px-4 py-2 text-white bg-indigo-600 rounded">Zarejestruj</button>
        </form>
      </div>
    </div>
  );
};

export default Register;
