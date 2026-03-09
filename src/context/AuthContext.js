import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  getUser,
  saveUser,
  clearUser,
  clearAllData,
  isOnboardingDone,
  markOnboardingDone,
} from '../utils/storage';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [onboardingDone, setOnboardingDone] = useState(false);

  useEffect(() => {
    loadStoredUser();
  }, []);

  const loadStoredUser = async () => {
    try {
      const [storedUser, obDone] = await Promise.all([getUser(), isOnboardingDone()]);
      if (storedUser) setUser(storedUser);
      setOnboardingDone(!!obDone);
    } finally {
      setLoading(false);
    }
  };

  const register = useCallback(async ({ name, email, password, role }) => {
    // Simulate registration – in production this would call an API
    const newUser = {
      id: `user_${Date.now()}`,
      name,
      email,
      role, // 'giver' | 'finder'
      avatar: null,
      joinedAt: new Date().toISOString(),
    };
    await saveUser(newUser);
    setUser(newUser);
    return newUser;
  }, []);

  const login = useCallback(async ({ email, password }) => {
    // Simulate login
    const fakeUser = {
      id: `user_${Date.now()}`,
      name: email.split('@')[0],
      email,
      role: 'finder',
      avatar: null,
      joinedAt: new Date().toISOString(),
    };
    await saveUser(fakeUser);
    setUser(fakeUser);
    return fakeUser;
  }, []);

  const logout = useCallback(async () => {
    await clearAllData();
    setUser(null);
    setOnboardingDone(false);
  }, []);

  const updateUser = useCallback(async (updates) => {
    const updated = { ...user, ...updates };
    await saveUser(updated);
    setUser(updated);
    return updated;
  }, [user]);

  const switchRole = useCallback(async () => {
    const newRole = user.role === 'giver' ? 'finder' : 'giver';
    return updateUser({ role: newRole });
  }, [user, updateUser]);

  const completeOnboarding = useCallback(async () => {
    await markOnboardingDone();
    setOnboardingDone(true);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        onboardingDone,
        register,
        login,
        logout,
        updateUser,
        switchRole,
        completeOnboarding,
        isGiver: user?.role === 'giver',
        isFinder: user?.role === 'finder',
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
