import { Navigate, Outlet } from 'react-router-dom';
import { useStateContext } from '../contexts/ContextProvider';

export default function UserRoute() {
  const { token } = useStateContext();
  return token ? <Outlet /> : <Navigate to="/login" />;
}