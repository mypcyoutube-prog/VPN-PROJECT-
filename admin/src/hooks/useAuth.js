import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { login, logout } from '@/Redux/Slices/AuthSlice';

export function useAuth() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, accessToken, status, error } = useSelector((state) => state.auth);

  const signIn = async (credentials) => {
    const result = await dispatch(login(credentials));
    if (login.fulfilled.match(result)) navigate('/dashboard');
    return result;
  };

  const signOut = () => {
    dispatch(logout());
    navigate('/login');
  };

  return { user, isAuthenticated: Boolean(accessToken), status, error, signIn, signOut };
}
