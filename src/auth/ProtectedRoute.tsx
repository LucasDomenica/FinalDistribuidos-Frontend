import { useAuth0 } from "@auth0/auth0-react";
import { ReactNode, useEffect } from "react";
import { Navigate } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";
import { useShallow } from "zustand/shallow";
import { normalizeRole } from "../utils/roles";

interface Props {
  children: ReactNode;
  allowedRoles: string[];
}

const VITE_AUTH0_AUDIENCE = import.meta.env.VITE_AUTH0_AUDIENCE;

export const ProtectedRoute = ({ children, allowedRoles }: Props) => {
  const { isAuthenticated, isLoading, user, getAccessTokenSilently } =
    useAuth0();

  const { rol: storedRol, setRol, setToken } = useAuthStore(
    useShallow((state) => ({
      rol: state.rol,
      setToken: state.setToken,
      setRol: state.setRol,
    }))
  );
  const handleToken = async () => {
    if (!isAuthenticated || !user) return;
    try {
      const data = await getAccessTokenSilently({
        authorizationParams: { audience: VITE_AUTH0_AUDIENCE },
      });
      setToken(data);
      if (user) {
        const rol = normalizeRole(user[`${VITE_AUTH0_AUDIENCE}/roles`]?.[0]);
        if (rol) {
          setRol(rol);
        }
      }
    } catch (error: any) {
      // "login_required" es esperable en algunos flujos y no bloquea la app.
      if (error?.error === "login_required" || error?.message === "Login required") {
        return;
      }
      console.error("Error al obtener token silenciosamente", error);
    }
  };
  useEffect(() => {
    handleToken();
  }, [isAuthenticated, user]);

  if (isLoading) return null;
  if (!isAuthenticated || !user) return <Navigate to="/" />;

  const rolFromToken = normalizeRole(user[`${VITE_AUTH0_AUDIENCE}/roles`]?.[0]);
  const rol = rolFromToken || storedRol;

  if (!rol || !allowedRoles.includes(rol)) return <Navigate to="/" />;

  return <>{children}</>;
};
