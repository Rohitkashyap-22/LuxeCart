import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { Navigate, useLocation } from "react-router-dom";

const ProtectedRoute = ({ children }) => {
  const { user, authLoading } = useContext(AuthContext);
  const location = useLocation();

  // AUTHENTICATION REMANINING
  if (authLoading) return null;

  // USER = NOT EXIST
  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  // USER !=  ADMIN
  if (user.role !== "ADMIN") {
     return <Navigate to="/" replace />;
  }

  // USER = ADMIN
  return children;
};

export default ProtectedRoute;