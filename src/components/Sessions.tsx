// src/components/Sessions.tsx

import React, { useState, useEffect } from 'react';
import api from "../api";
import { useNavigate } from 'react-router-dom';

// Definicja typu dla sesji
interface Session {
    sessionId: string;
    device: string;
    ipAddress: string;
    loginTime: string;
}

const Sessions: React.FC = () => {
    const [sessions, setSessions] = useState<Session[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const navigate = useNavigate();

    // Adres URL Twojego backendu
    const API_URL = 'http://localhost:3000/api/auth';


    useEffect(() => {
        // Funkcja do pobierania sesji
        const fetchSessions = async () => {
            try {
                const response = await api.get(`${API_URL}/sessions`, {
                    
                });
                setSessions(response.data.sessions);
            } catch (err) {
                console.error('Błąd podczas pobierania sesji:', err);
                setError('Nie udało się pobrać sesji.');
            } finally {
                setLoading(false);
            }
        };

        /* // Konfiguracja Socket.IO
        const socket = io(SOCKET_URL, {
            withCredentials: true,
        });

        // łączenie z serwerem Socket.IO
        socket.on('connect', () => {
            console.log('Połączono z serwerem Socket.IO.');
            // Po połączeniu wyślij ID sesji do serwera
            // UWAGA: ID sesji musisz pobrać z ciasteczka lub z odpowiedzi serwera po logowaniu
            // Tutaj symulujemy pobranie ID sesji (np. z ciasteczka 'connect.sid')
            const sessionIdCookie = document.cookie.split('; ').find(row => row.startsWith('connect.sid='));
            const sessionId = sessionIdCookie ? sessionIdCookie.split('=')[1].split('.')[0] : null;
            if (sessionId) {
                 socket.emit('linkSession', { sessionId });
            }
        }); */
        
        // Nasłuchiwanie na zdarzenie wylogowania
/*         socket.on('forceLogout', () => {
            console.log('Otrzymano sygnał wylogowania, przekierowanie do logowania...');
            // Wyloguj użytkownika lokalnie
            localStorage.removeItem('user');
            // Przekieruj na stronę logowania
            navigate('/login');
        }); */

        fetchSessions();

        // Funkcja czyszcząca po odmontowaniu komponentu
        return () => {
            // socket.disconnect();
        };

    }, [navigate]);

    // Funkcja do wylogowywania sesji
    const handleLogoutSession = async (sessionId: string) => {
        try {
            await api.post(`/auth/logoutsession`, { sessionId }, {
                
            });
            // Usuń usuniętą sesję ze stanu komponentu
            setSessions(sessions.filter(s => s.sessionId !== sessionId));
        } catch (err) {
            console.error('Błąd podczas wylogowywania sesji:', err);
            setError('Nie udało się wylogować sesji.');
        }
    };

    if (loading) return <div className="p-4">Ładowanie...</div>;
    if (error) return <div className="p-4 text-red-500">{error}</div>;

    return (
        <div className="container mx-auto p-4">
            <h1 className="text-2xl font-bold mb-4">Aktywne sesje</h1>
            {sessions.length === 0 ? (
                <p>Brak aktywnych sesji.</p>
            ) : (
                <ul className="space-y-4">
                    {sessions.map((session) => (
                        <li key={session.sessionId} className="p-4 border rounded-lg shadow-sm flex justify-between items-center">
                            <div>
                                <p className="font-semibold">Urządzenie: {session.device}</p>
                                <p className="text-sm text-gray-600">IP: {session.ipAddress}</p>
                                <p className="text-sm text-gray-600">Zalogowano: {new Date(session.loginTime).toLocaleString()}</p>
                            </div>
                            <button
                                onClick={() => handleLogoutSession(session.sessionId)}
                                className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded transition-colors"
                            >
                                Wyloguj
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

export default Sessions;