import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api, { getCsrfToken } from '../api';

const Profile = () => {
  const { user } = useAuth();
  const [email, setEmail] = useState(user?.email || '');
  const [username, setUsername] = useState(user?.username || '');
  const [firstName, setFirstName] = useState(user?.firstName || '');
  const [lastName, setLastName] = useState(user?.lastName || '');
  const [birthDate, setBirthDate] = useState(user?.birthDate ? user.birthDate.substring(0, 10) : '');
  const [gender, setGender] = useState(user?.gender || '');
  const [billingAddress, setBillingAddress] = useState(user?.billingAddress || '');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');

    try {
      await getCsrfToken();
      const response = await api.put('/auth/profile', { 
        email, 
        username,
        firstName,
        lastName,
        birthDate,
        gender,
        billingAddress,
        password
      });
      setMessage(response.data.message);
    } catch (error: any) {
      setMessage(error.response?.data?.message || 'Wystąpił błąd podczas aktualizacji.');
    }
  };

  return (
    <div className="flex justify-center items-center h-screen bg-gray-100">
      <div className="w-full max-w-md p-8 space-y-4 bg-white rounded shadow-md">
        <h2 className="text-2xl font-bold text-center">Edycja profilu</h2>
        {message && <p className="text-center text-red-500">{message}</p>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3 py-2 mt-1 border rounded" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Nazwa użytkownika</label>
            <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} className="w-full px-3 py-2 mt-1 border rounded" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Imię</label>
            <input type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} className="w-full px-3 py-2 mt-1 border rounded" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Nazwisko (opcjonalnie)</label>
            <input type="text" value={lastName} onChange={(e) => setLastName(e.target.value)} className="w-full px-3 py-2 mt-1 border rounded" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Data urodzenia</label>
            <input type="date" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} className="w-full px-3 py-2 mt-1 border rounded" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Płeć (opcjonalnie)</label>
            <input type="text" value={gender} onChange={(e) => setGender(e.target.value)} className="w-full px-3 py-2 mt-1 border rounded" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Adres do rozliczeń (opcjonalnie)</label>
            <input type="text" value={billingAddress} onChange={(e) => setBillingAddress(e.target.value)} className="w-full px-3 py-2 mt-1 border rounded" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Nowe hasło (opcjonalnie)</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-3 py-2 mt-1 border rounded" placeholder="Zostaw puste, aby nie zmieniać" />
          </div>
          <button type="submit" className="w-full px-4 py-2 text-white bg-indigo-600 rounded hover:bg-indigo-700">Zapisz zmiany</button>
        </form>
      </div>
    </div>
  );
};

export default Profile;