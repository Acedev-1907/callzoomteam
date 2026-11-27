import React, { createContext, useContext, useState } from "react";
import { jwtDecode } from "jwt-decode";

const AuthContext = createContext(null);

const STORAGE_KEY = "aloteam_google_user";

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const hasGoogleClientId = Boolean(
    process.env.REACT_APP_GOOGLE_CLIENT_ID &&
      process.env.REACT_APP_GOOGLE_CLIENT_ID.trim() !== ""
  );

  const loginWithCredential = (credential) => {
    try {
      const decoded = jwtDecode(credential);
      const nextUser = {
        name: decoded.name || decoded.email || "Google User",
        email: decoded.email || "",
        picture: decoded.picture || "",
      };
      setUser(nextUser);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextUser));
      localStorage.setItem("aloteam_name", nextUser.name);
    } catch (err) {
      console.error("Failed to decode Google credential", err);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <AuthContext.Provider
      value={{ user, hasGoogleClientId, loginWithCredential, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
