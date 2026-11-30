import "./Auth.css";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";

const Auth = ({ isLogin }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useContext(AuthContext);
  
  
  const [registerData, setRegisterData] = useState({
    fullname: "",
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

  const handleLoginSubmit = (e) => {
    e.preventDefault();

    const existingUsers = JSON.parse(localStorage.getItem("users")) || [];

    const matchedUser = existingUsers.find(
      (user) =>
        user.email.toLowerCase() === loginData.email.trim().toLowerCase() &&
        user.password === loginData.password,
    );

    if (!matchedUser) {
      alert("Invalid email or password");
      return;
    }

    // using login fxn from context 
    login({
      fullname: matchedUser.fullname,
      email: matchedUser.email,
    });

    alert("Login successful!");
    const redirectTo = location.state?.from || "/";
    navigate(redirectTo, { replace: true });

  };

  const handleRegisterSubmit = (e) => {
    e.preventDefault();

    const passwordRegex = /^(?=.*[A-Z])(?=.*[!@#$%^&*])[A-Za-z\d!@#$%^&*]{8,}$/;

    if (!passwordRegex.test(registerData.password)) {
      alert(
        "Password must contain at least one capital letter and one special character",
      );
      return;
    }

    if (registerData.password !== registerData.confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    const existingUsers = JSON.parse(localStorage.getItem("users")) || [];

    const userExists = existingUsers.some(
      (user) =>
        user.email.toLowerCase() === registerData.email.trim().toLowerCase(),
    );

    if (userExists) {
      alert("Email already registered");
      return;
    }

    const updatedUsers = [
      ...existingUsers,
      {
        ...registerData,
        email: registerData.email.trim(),
      },
    ];

    localStorage.setItem("users", JSON.stringify(updatedUsers));
    alert("Registration successful!");
    navigate("/login");
  };

  return (
    <div className="auth">
      {isLogin ? (
        <div className="heading">
          <h2>Welcome Back</h2>
          <p>Login to your LuxeCart account</p>
        </div>
      ) : (
        <div className="heading">
          <h2>Create Account</h2>
          <p>Create your LuxeCart account</p>
        </div>
      )}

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
          <label htmlFor="fullname">Full Name</label>
          <input
            type="text"
            name="fullname"
            id="fullname"
            value={registerData.fullname}
            placeholder="Enter your name"
            required
            minLength={3}
            onChange={handleRegisterInput}
          />

          <label htmlFor="email">Email</label>
          <input
            type="email"
            name="email"
            id="email"
            value={registerData.email}
            placeholder="Enter your email"
            required
            onChange={handleRegisterInput}
          />

          <label htmlFor="password">Password</label>
          <input
            type="password"
            name="password"
            id="password"
            value={registerData.password}
            placeholder="Enter your password"
            required
            minLength={8}
            onChange={handleRegisterInput}
          />

          <label htmlFor="confirmPassword">Confirm Password</label>
          <input
            type="password"
            name="confirmPassword"
            id="confirmPassword"
            value={registerData.confirmPassword}
            placeholder="Confirm your password"
            required
            minLength={8}
            onChange={handleRegisterInput}
          />

          <button type="submit">Register</button>
        </form>
      )}
    </div>
  );
};

export default Auth;
