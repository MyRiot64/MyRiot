import { createContext, useContext, useState, useEffect, type ReactNode, useCallback } from 'react';
import api, { clearCsrfToken } from '../api';
import { io, Socket } from 'socket.io-client';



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

// singleton socket.io
export const socket: Socket = io("http://localhost:3000", {
  withCredentials: true,
  autoConnect: true,
});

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
      // próbujemy wylogować się na serwerze
      await api.post('/auth/logout');
    } catch (err) {
      console.warn('Nie udało się wylogować na serwerze:', err);
      // można dodatkowo sprawdzić status, np. 401/403, ale nie jest konieczne
    } finally {
      // zawsze czyścimy lokalny stan, nawet jeśli serwer zgłosił błąd
      syncUser(null);
      clearCsrfToken();
      socket.disconnect();
      socket.connect(); // tryb anonimowy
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
    const handleLogout = (_data: { userId: number | null }) => {
      console.log("Otrzymano sygnał wylogowania z serwera");
      logout();
    };

    const onLoginSuccess = (user: User) => {
      console.log("Dane usera z socket.io:", user);
      syncUser(user); // zapiszesz w localStorage
    };

    socket.on("logoutUser", handleLogout);
    socket.on("loginSuccess", onLoginSuccess);

    // realtime posty
    socket.on("new_post", (post) => {
      window.dispatchEvent(new CustomEvent("new_post", { detail: post }));
    });
    socket.on("update_post", (post) => {
      window.dispatchEvent(new CustomEvent("update_post", { detail: post }));
    });
    socket.on("delete_post", (postId) => {
      window.dispatchEvent(new CustomEvent("delete_post", { detail: postId }));
    });

    return () => {
      socket.off("logoutUser", handleLogout);
      socket.off("loginSuccess", onLoginSuccess);
      socket.off("new_post");
      socket.off("update_post");
      socket.off("delete_post");
    };
  }, [logout, syncUser] );

  const login = async (loginInput: string, passwordInput: string) => {
  try {
    const response = await api.post('/auth/login', {
      login: loginInput, // Musi zgadzać się z oczekiwaniem backendu
      password: passwordInput,
    });

    const {user, csrfToken } = response.data;
    
    if (csrfToken) {
      sessionStorage.setItem('csrfToken', csrfToken);
    }
    if (user) {
      syncUser(user); // <--- tutaj ustawiasz stan i localStorage
    }
    // reconnect socket po zalogowaniu
    socket.disconnect();
    socket.connect();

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