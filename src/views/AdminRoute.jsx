import { Navigate, Outlet } from 'react-router-dom';
import { useStateContext } from '../contexts/ContextProvider';

export default function AdminRoute() {
  const { user, token } = useStateContext();

  if (!token) {
    return <Navigate to="/login" state={{ from: location.pathname }} />;
  }

  if (user?.role !== 'admin') {
    return <Navigate to="/home" />;
  }

  return <Outlet />;
}