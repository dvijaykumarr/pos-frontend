const JWT_KEY = "jwt";
const REMEMBER_KEY = "pos_remember";

export const getToken = () =>
  localStorage.getItem(JWT_KEY) || sessionStorage.getItem(JWT_KEY);

export const setToken = (token, remember = true) => {
  clearToken();
  if (!token) return;
  const storage = remember ? localStorage : sessionStorage;
  storage.setItem(JWT_KEY, token);
  localStorage.setItem(REMEMBER_KEY, remember ? "1" : "0");
};

export const clearToken = () => {
  localStorage.removeItem(JWT_KEY);
  sessionStorage.removeItem(JWT_KEY);
  localStorage.removeItem("token");
  localStorage.removeItem(REMEMBER_KEY);
};

export const shouldRemember = () => localStorage.getItem(REMEMBER_KEY) !== "0";
