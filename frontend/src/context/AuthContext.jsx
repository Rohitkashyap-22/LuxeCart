import { createContext, useEffect, useState } from "react";
import api from "../services/api";
const AuthContext = createContext();

const AuthProvider = ({ children }) => {
   const [user, setUser] = useState(null);
   const [authLoading, setAuthLoading] = useState(true);

   // this useEffect is to retrieve the userdetails whether login or logout [ will run after INITIAL RENDER (on mount)]
   // if user logged in before refresh -> restore the user
   // if user logged out before refresh -> user = null
   // and when this effect execuets, set the auth loading false

   useEffect(() => {
      const checkAuth = async () => {
         try {
            const response = await api.get("/auth/me");
            setUser(response.data.user);
         } catch (error) {
            setUser(null);
         } finally {
            setAuthLoading(false);
         }
      };

      checkAuth();
   }, []);

   const login = (userData) => {
      setUser(userData);
   };

   const logout = async () => {
      try {
         await api.post("/auth/logout");
         setUser(null);
      } catch (error) {
         console.error("Logout failed:", error);
      }
   };

   return (
      <AuthContext.Provider
         value={{
            user,
            authLoading,
            setUser,
            login,
            logout,
         }}
      >
         {children}
      </AuthContext.Provider>
   );
};

export { AuthContext, AuthProvider };
