import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import Header from './components/Header';
import Login from './pages/Login';
import Register from './pages/Register';
import ProtectedRoute from './context/ProtectedRoute';
import { useAuth } from './context/AuthContext';
import HomePage from './pages/HomePage'; 
import Dashboard from './pages/Dashboard'; 
import Profile  from './pages/Profile'; 


function App() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        // Przekierowanie na dashboard tylko jeśli użytkownik jest zalogowany
        // i znajduje się na stronie logowania lub rejestracji.
        if (user && (location.pathname === '/login' || location.pathname === '/register')) {
            navigate('/tablica');
        }
    }, [user, navigate, location]);

    return (
        <div>
            <Header />
            <main className="p-4">
                <Routes>
                    {/* Publiczne */}
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/*" element={<HomePage />} />

                    {/* Chronione */}
                    <Route path="/tablica/*" element={<ProtectedRoute />}>
                        <Route index element={<Dashboard />} />        {/* /tablica */}
                        <Route path="profile" element={<Profile />} /> {/* /tablica/profile */}
                    </Route>
                </Routes>
            </main>
        </div>
    );
}

export default App;