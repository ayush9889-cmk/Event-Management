import { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [organization, setOrganization] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadOrganization = async () => {
      const token = localStorage.getItem('org_token');
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await api.get('/auth/me');
        setOrganization(res.data.organization);
      } catch (err) {
        localStorage.removeItem('org_token');
        setOrganization(null);
      } finally {
        setLoading(false);
      }
    };
    loadOrganization();
  }, []);

  const login = (token, orgData) => {
    localStorage.setItem('org_token', token);
    setOrganization(orgData);
  };

  const logout = () => {
    localStorage.removeItem('org_token');
    setOrganization(null);
  };

  return (
    <AuthContext.Provider value={{ organization, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
