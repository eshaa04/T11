import React, { createContext, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const AuthContext = createContext(null);

// TODO: get the BACKEND_URL.

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:3000";

/*
 * This provider should export a `user` context state that is
 * set (to non-null) when:
 *     1. a hard reload happens while a user is logged in.
 *     2. the user just logged in.
 * `user` should be set to null when:
 *     1. a hard reload happens when no users are logged in.
 *     2. the user just logged out.
 */
export const AuthProvider = ({ children }) => {
  const navigate = useNavigate();
  // const user = null; // TODO: Modify me.

  const [user, setUser] = useState(null);

  useEffect(() => {
    // TODO: complete me, by retriving token from localStorage and make an api call to GET /user/me.

    async function loadUser() {
      const token = localStorage.getItem("token");

      if (!token) {
        setUser(null);
        return;
      }

      // call endpoint

      try {
        const res = await fetch(`${BACKEND_URL}/user/me`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await res.json();

        if (!res.ok) {
          setUser(null);
        }

        setUser(data.user);
      } catch (error) {
        setUser(null);
      }
    }

    loadUser();
  }, []);

  /*
   * Logout the currently authenticated user.
   *s
   * @remarks This function will always navigate to "/".
   */
  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);

    navigate("/");
  };

  /**
   * Login a user with their credentials.
   *
   * @remarks Upon success, navigates to "/profile".
   * @param {string} username - The username of the user.
   * @param {string} password - The password of the user.
   * @returns {string} - Upon failure, Returns an error message.
   */
  const login = async (username, password) => {
    // TODO: complete me

    try {
      const data_input = { username: username, password: password };

      const res = await fetch(`${BACKEND_URL}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data_input),
      });

      const loginData = await res.json();

      if (!res.ok) {
        throw new Error(loginData.message);
      }
      localStorage.setItem("token", loginData.token);

      const user = await fetch(`${BACKEND_URL}/user/me`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${loginData.token}`,
        },
      });

      // update user context state TO DO

      const userData = await user.json();

      console.log(user.status);

      if (!user.ok) {
        throw new Error(userData.message);
      }

      console.log(userData.user);

      setUser(userData.user);

      navigate("/profile");
      return null;
    } catch (err) {
      return err.message;
    }
  };

  /**
   * Registers a new user.
   *
   * @remarks Upon success, navigates to "/".
   * @param {Object} userData - The data of the user to register.
   * @returns {string} - Upon failure, returns an error message.
   */
  const register = async (userData) => {
    try {
      const res = await fetch(`${BACKEND_URL}/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(userData),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message);
      }

      navigate("/success");
      return null;
    } catch (err) {
      return err.message;
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};
