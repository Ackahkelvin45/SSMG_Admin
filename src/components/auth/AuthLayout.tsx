import { Navigate, Outlet, useLocation } from "react-router";
import { useSelector } from "react-redux";
import { selectCurrentToken } from "../../features/auth/authSlice";
import type { RootState } from "../../app/store";

const AuthUserLayout: React.FC = () => {
  const token = useSelector((state: RootState) => selectCurrentToken(state));
  const location = useLocation();

  return token ? (
    <Outlet />
  ) : (
    <Navigate to="/signin" state={{ from: location }} replace />
  );
};

export default AuthUserLayout;
