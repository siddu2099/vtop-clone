// context/AuthContext.js — Global auth state
import React, { createContext, useContext, useState, useEffect } from 'react';
import API from '../utils/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(null);
  const [token, setToken]     = useState(localStorage.getItem('vtop_token'));
  const [loading, setLoading] = useState(true);  // true while verifying token

  // On app load, restore user from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('vtop_user');
    if (stored && token) {
      setUser(JSON.parse(stored));
    }
    setLoading(false);
  }, [token]);

  const login = async (userId, password) => {
    const { data } = await API.post('/auth/login', { userId, password });
    localStorage.setItem('vtop_token', data.token);
    localStorage.setItem('vtop_user', JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    return data.user;  // return so caller can redirect based on role
  };

  const logout = () => {
    localStorage.removeItem('vtop_token');
    localStorage.removeItem('vtop_user');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook for easy access
export const useAuth = () => useContext(AuthContext);
