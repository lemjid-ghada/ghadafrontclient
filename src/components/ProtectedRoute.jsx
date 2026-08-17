import { useEffect, useState } from 'react';
import { useNavigate, Outlet } from 'react-router-dom';

export const ProtectedRoute = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');

    if (!token) {
      navigate('/login', { replace: true });
      setIsLoading(false);
      return;
    }

    try {
      const user = JSON.parse(userStr || '{}');
      // ✅ Autoriser tous les rôles (client, admin, conseiller)
      if (user.role === 'client' || user.role === 'admin' || user.role === 'conseiller') {
        setIsAuthorized(true);
      } else {
        navigate('/login', { replace: true });
      }
    } catch {
      navigate('/login', { replace: true });
    }

    setIsLoading(false);
  }, [navigate]);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <p className="text-slate-500">Chargement...</p>
      </div>
    );
  }

  if (!isAuthorized) {
    return null;
  }

  return <Outlet />;
};