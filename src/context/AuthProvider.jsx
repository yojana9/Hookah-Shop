import { createContext, useContext, useMemo, useState } from "react";
import { login as apiLogin, register as apiRegister } from "@/api/auth";

const AuthCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);

export default function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("jwt") || "");
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("user") || "null"));

  function setSession(jwt, usr) {
    setToken(jwt);
    setUser(usr);
    localStorage.setItem("jwt", jwt);
    localStorage.setItem("user", JSON.stringify(usr));
  }
  function logout() {
    setToken(""); setUser(null);
    localStorage.removeItem("jwt"); localStorage.removeItem("user");
  }

  async function login(identifier, password) {
    const { jwt, user } = await apiLogin(identifier, password);
    setSession(jwt, user);
  }
  async function register(username, email, password) {
    const { jwt, user } = await apiRegister(username, email, password);
    setSession(jwt, user);
  }

  const value = useMemo(() => ({ token, user, isAuthed: !!token, login, register, logout }), [token, user]);
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}
