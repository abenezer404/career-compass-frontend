// src/context/AuthContext.jsx  ← FINAL, PERFECT, FOREVER
import { createContext, useContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // ← THIS LINE SAVES THE WORLD
  const navigate = useNavigate();

  useEffect(() => {
    const saved = localStorage.getItem("auth");
    if (saved) {
      try {
        setUser(JSON.parse(saved));
      } catch (e) {
        localStorage.removeItem("auth");
      }
    }
    setLoading(false);
  }, []);

  const login = (token, role, email) => {
    const userData = { token, role, email };
    localStorage.setItem("auth", JSON.stringify(userData));
    setUser(userData);
    if (role == "EMPLOYER") {
      navigate("/employer/manage-jobs", { replace: true });
    } else if (role == "JOB_SEEKER") {
      navigate("/jobs", { replace: true });
    } else if (role == "ADMIN") {
      navigate("/admin/users", { replace: true });
    }
  };

  const logout = () => {
    localStorage.removeItem("auth");
    setUser(null);
    navigate("/login", { replace: true });
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}
