import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from './AuthContext';

const ProtectedRoute = () => {
  const { user } = useAuth();

  // Jeśli użytkownik nie jest zalogowany, przekieruj na login
  return user ? <Outlet /> : <Navigate to="/login" replace />;
};

export default ProtectedRoute;