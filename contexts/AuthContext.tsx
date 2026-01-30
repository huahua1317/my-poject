import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { getUsers, saveUser } from '../services/storageService';

interface AuthContextType {
  user: User | null;
  login: (role: UserRole) => void;
  logout: () => void;
  updateUserProfile: (updatedUser: User) => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    // Check local storage for persisted session
    const savedSession = localStorage.getItem('cp_auth_session');
    if (savedSession) {
      // Re-fetch the full user object from storageService to get latest profile updates
      const sessionUser = JSON.parse(savedSession);
      const allUsers = getUsers();
      const freshUser = allUsers.find(u => u.id === sessionUser.id);
      setUser(freshUser || sessionUser);
    }
  }, []);

  const login = (role: UserRole) => {
    // Find a user with that role from our "database" (storageService)
    const allUsers = getUsers();
    const targetUser = allUsers.find(u => u.role === role);
    
    if (targetUser) {
      setUser(targetUser);
      localStorage.setItem('cp_auth_session', JSON.stringify(targetUser));
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('cp_auth_session');
  };

  const updateUserProfile = (updatedUser: User) => {
    saveUser(updatedUser); // Save to "DB"
    setUser(updatedUser); // Update state
    localStorage.setItem('cp_auth_session', JSON.stringify(updatedUser)); // Update session
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, updateUserProfile, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};