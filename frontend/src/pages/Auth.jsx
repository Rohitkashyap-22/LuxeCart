import "./Auth.css";
import api from "../services/api";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";

const Auth = ({ isLogin }) => {
   const navigate = useNavigate();
   const location = useLocation();
   const { login } = useContext(AuthContext);

   const [registerData, setRegisterData] = useState({
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
   });

   const [loginData, setLoginData] = useState({
      email: "",
      password: "",
   });

   const handleLoginInput = (e) => {
      setLoginData({ ...loginData, [e.target.id]: e.target.value });
   };

   const handleRegisterInput = (e) => {
      setRegisterData({ ...registerData, [e.target.id]: e.target.value });
   };

   const handleLoginSubmit = async (e) => {
      e.preventDefault();

      try {
         const response = await api.post("/auth/login", loginData);
         login(response.data.user);
         alert("Login successful!");

         const redirectTo = location.state?.from || "/";
         navigate(redirectTo, { replace: true });
      } catch (error) {
         alert(error.response?.data?.message || "Login failed");
      }
   };

   const handleRegisterSubmit = async (e) => {
      e.preventDefault();

      try {
         await api.post("/auth/register", registerData);
         alert("Registration successful!");
         navigate("/login");
      } catch (error) {
         alert(error.response?.data?.message || "Registration failed");
      }
   };

   return (
      <div className="auth">
         {isLogin  
          ? <div className="heading">
               <h2>Welcome Back</h2>
               <p>Login to your LuxeCart account</p>
            </div>
          : 
            <div className="heading">
               <h2>Create Account</h2>
               <p>Create your LuxeCart account</p>
            </div>
         }

         <div className="toggletab">
            <Link className={isLogin ? "active" : ""} to="/login">
               Login
            </Link>
            <Link className={!isLogin ? "active" : ""} to="/register">
               Register
            </Link>
         </div>

         {isLogin ? (
            <form className="auth-form" onSubmit={handleLoginSubmit}>
               <label htmlFor="email">Email</label>
               <input
                  type="email"
                  name="email"
                  id="email"
                  value={loginData.email}
                  onChange={handleLoginInput}
                  placeholder="Enter your email"
                  required
               />

               <label htmlFor="password">Password</label>
               <input
                  type="password"
                  name="password"
                  id="password"
                  value={loginData.password}
                  onChange={handleLoginInput}
                  placeholder="Enter your password"
                  required
               />

               <button type="submit">Login</button>
            </form>
         ) : (
            <form className="auth-form" onSubmit={handleRegisterSubmit}>
               <label htmlFor="name">Full Name</label>
               <input
                  type="text"
                  name="name"
                  id="name"
                  value={registerData.name}
                  onChange={handleRegisterInput}
                  placeholder="Enter your name"
                  required
                  minLength={3}
               />

               <label htmlFor="email">Email</label>
               <input
                  type="email"
                  name="email"
                  id="email"
                  value={registerData.email}
                  onChange={handleRegisterInput}
                  placeholder="Enter your email"
                  required
               />

               <label htmlFor="password">Password</label>
               <input
                  type="password"
                  name="password"
                  id="password"
                  value={registerData.password}
                  onChange={handleRegisterInput}
                  placeholder="Enter your password"
                  required
                  minLength={8}
               />

               <label htmlFor="confirmPassword">Confirm Password</label>
               <input
                  type="password"
                  name="confirmPassword"
                  id="confirmPassword"
                  value={registerData.confirmPassword}
                  onChange={handleRegisterInput}
                  placeholder="Confirm your password"
                  required
                  minLength={8}
               />

               <button type="submit">Register</button>
            </form>
         )}
      </div>
   );
};

export default Auth;
