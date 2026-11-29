import { createContext, useEffect, useState } from "react";

const AuthContext = createContext();

const AuthProvider = ({children}) => {

     const [user, setUser] = useState(null)


     // ye user ko udpate krne ke liye nahi hai .iska kaam sirf phle se stored user ko restore krna hai taki data lost na ho page refresh krne pe. isliye sirf mount pe chalta (on page refresh)
     useEffect(() => {
       const loggedInUser = localStorage.getItem("loggedInUser");
       if (loggedInUser) {
         setUser(JSON.parse(loggedInUser));
       }
     }, []);
     
     const login = (userData) => {
       setUser(userData);
       localStorage.setItem("loggedInUser", JSON.stringify(userData));
     };

     const logout = () => {
       setUser(null);
       localStorage.removeItem("loggedInUser");
     };

     return (
          <AuthContext.Provider 
               value={{
                    user,
                    setUser,
                    login,
                    logout
               }}>
               {children}
          </AuthContext.Provider>
     )
}

export {AuthContext, AuthProvider}