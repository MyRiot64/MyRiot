import { useAuth } from '../context/AuthContext';

interface AuthContentProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

const AuthContent = ({ children, fallback = null }: AuthContentProps) => {
  const { user } = useAuth();
  return <>{user ? children : fallback}</>;
};

export default AuthContent;