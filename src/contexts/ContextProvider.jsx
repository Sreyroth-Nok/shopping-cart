import { createContext, useContext, useState, useCallback } from "react";

const StateContext = createContext({
  user: null,
  token: null,
  notification: null,
  role: null,
  setUser: () => {},
  setToken: () => {},
  setNotification: () => {},
  logout: () => {}
});

export const ContextProvider = ({ children }) => {
  const [user, _setUser] = useState(() => {
    const storedUser = localStorage.getItem('USER');
    return storedUser ? JSON.parse(storedUser) : null;
  });
  
  const [notification, _setNotification] = useState('');
  const [token, _setToken] = useState(() => {
    const storedToken = localStorage.getItem('ACCESS_TOKEN');
    return storedToken || null;
  });
  
  const [role, _setRole] = useState(() => {
    return localStorage.getItem('role') || null;
  });

  const setNotification = useCallback((message) => {
    _setNotification(message);
    setTimeout(() => {
      _setNotification('');
    }, 5000);
  }, []);

  const setToken = useCallback((token) => {
    _setToken(token);
    if (token) {
      localStorage.setItem('ACCESS_TOKEN', token);
    } else {
      localStorage.removeItem('ACCESS_TOKEN');
    }
  }, []);

  const setUser = useCallback((userData) => {
    _setUser(userData);
    if (userData) {
      localStorage.setItem('USER', JSON.stringify(userData));
      if (userData.role) {
        localStorage.setItem('role', userData.role);
        _setRole(userData.role);
      }
    } else {
      localStorage.removeItem('USER');
      localStorage.removeItem('role');
      _setRole(null);
    }
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    _setRole(null);
  }, [setToken, setUser]);

  return (
    <StateContext.Provider value={{
      user,
      token,
      role,
      setUser,
      setToken,
      notification,
      setNotification,
      logout
    }}>
      {children}
    </StateContext.Provider>
  );
};

export const useStateContext = () => useContext(StateContext);