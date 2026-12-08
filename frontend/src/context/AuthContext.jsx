import { createContext, useCallback, useContext, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [customer, setCustomer] = useState(() => JSON.parse(localStorage.getItem("customer") || "null"));
  const [token, setToken] = useState(() => localStorage.getItem("token") || "");
  const role = customer?.role || "";

  const login = useCallback((data) => {
    setCustomer(data.customer);
    setToken(data.token);
    localStorage.setItem("customer", JSON.stringify(data.customer));
    localStorage.setItem("token", data.token);
  }, []);

  const logout = useCallback(() => {
    setCustomer(null);
    setToken("");
    localStorage.removeItem("customer");
    localStorage.removeItem("token");
  }, []);

  return <AuthContext.Provider value={{ customer, token, role, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
