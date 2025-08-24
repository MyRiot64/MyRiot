import { createContext, useContext, useState, useEffect, type ReactNode, useCallback } from 'react';
import api, { clearCsrfToken } from '../../api';
import { io } from 'socket.io-client';

interface User {
  id: number;
  email: string;
  username: string; // Dodane pole
  role: string;
  firstName: string; // Dodane pole
  lastName: string; // Dodane pole
  birthDate: string; // Dodane pole
  gender: string; // Dodane pole
  billingAddress: string; // Dodane pole
  avatar: string; // Dodane pole
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);

  const syncUser = useCallback((newUser: User | null) => {
    if (newUser) {
      localStorage.setItem('user', JSON.stringify(newUser));
    } else {
      localStorage.removeItem('user');
    }
    setUser(newUser);
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
      syncUser(null);
      clearCsrfToken();
    } catch (error) {
      throw error;
    }
  }, [syncUser]);

  // Efekt 1: Przywracanie stanu z localStorage przy ładowaniu
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const parsedUser: User = JSON.parse(storedUser);
        setUser(parsedUser);
      } catch (error) {
        localStorage.removeItem('user');
        setUser(null);
      }
    }
  }, []);

  // Efekt 2: Nasłuchiwanie na zmiany w localStorage, aby synchronizować karty
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'user') {
        if (e.newValue) {
          const parsedUser: User = JSON.parse(e.newValue);
          setUser(parsedUser);
        } else {
          setUser(null);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Efekt 3: WebSocket
  useEffect(() => {
    const newSocket = io('http://localhost:3000', { withCredentials: true });
    
    const handleLogout = (data: { userId: number }) => {
      console.log('Otrzymano sygnał wylogowania z serwera. Wylogowuję lokalnie...');
      const loggedInUser = localStorage.getItem('user');
      if (loggedInUser) {
        const parsedUser: User = JSON.parse(loggedInUser);
        if (parsedUser.id === data.userId) {
          logout();
        }
      }
    };
    newSocket.on('connect', () => {
        console.log('Połączono z WebSocket DLA WYLOGOWAŃ!!!');
        
        // KLUCZOWA ZMIANA: Wysyłamy pełny klucz sesji, który jest w ciasteczku
        const sessionIdCookie = document.cookie.split('; ').find(row => row.startsWith('connect.sid='));
        
        if (sessionIdCookie) {
            const rawSessionId = sessionIdCookie.split('=')[1];
            // ID sesji w ciasteczku ma format 's%3A<ID>.<podpis>'
            // Prawidłowy klucz Redis to 'sess:<ID>'
            const sessionId = `sess:${decodeURIComponent(rawSessionId).split('.')[0].substring(2)}`;
            
            console.log(`Wysłano ID sesji do serwera: ${sessionId}`);
            newSocket.emit('linkSession', { sessionId });
        }
    });
    
    // 👇 Posty - realtime update
    newSocket.on("new_post", (post) => {
      window.dispatchEvent(new CustomEvent("new_post", { detail: post }));
    });

    newSocket.on("update_post", (post) => {
      window.dispatchEvent(new CustomEvent("update_post", { detail: post }));
    });

    newSocket.on("delete_post", (postId) => {
      window.dispatchEvent(new CustomEvent("delete_post", { detail: postId }));
    });

    newSocket.on('connect', () => console.log('Połączono z WebSocket!'));
    newSocket.on('disconnect', () => console.log('Rozłączono z WebSocket.'));
    newSocket.on('logoutUser', handleLogout);
    

    return () => {
      newSocket.off('logoutUser', handleLogout);
      newSocket.disconnect();
    };
  }, [logout]);

  const login = async (loginInput: string, passwordInput: string) => {
  try {
    const response = await api.post('/auth/login', {
      login: loginInput, // Musi zgadzać się z oczekiwaniem backendu
      password: passwordInput,
    });

    const { user, csrfToken } = response.data;
    syncUser(user);
    if (csrfToken) {
      sessionStorage.setItem('csrfToken', csrfToken);
    }
  } catch (error) {
    throw error;
  }
};

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};