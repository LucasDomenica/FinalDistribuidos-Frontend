import { useAuth0 } from "@auth0/auth0-react";
import { useEffect } from "react";
import { useNavigate } from "react-router";

import axios from "axios";
import { useAuthStore } from "../../store/useAuthStore";
import { useShallow } from "zustand/shallow";
import styles from "./Screens.module.css";
import { normalizeRole } from "../../utils/roles";

const VITE_AUTH0_AUDIENCE = import.meta.env.VITE_AUTH0_AUDIENCE;
const VITE_API_SERVER_URL = import.meta.env.VITE_API_SERVER_URL;

export const LoginRedirect = () => {
  const { user, isAuthenticated, isLoading, getAccessTokenSilently } =
    useAuth0();

  const { setRol, setToken } = useAuthStore(
    useShallow((state) => ({
      setToken: state.setToken,
      setRol: state.setRol,
    }))
  );
  const navigate = useNavigate();

  useEffect(() => {
    const checkUserInDB = async () => {
      if (isLoading || !isAuthenticated || !user) return;
      
      const sub = user.sub;
      const rawRol = user[`${VITE_AUTH0_AUDIENCE}/roles`]?.[0];
      const rol = normalizeRole(rawRol);
  
      try {
        const token = await getAccessTokenSilently({
          authorizationParams: { audience: VITE_AUTH0_AUDIENCE },
        });
        setToken(token);
        
        if (rol === undefined || rol === null || !rol) {
          setRol(null);
          const response = await axios.post(
            `${VITE_API_SERVER_URL}/api/admin/users/getUserById`,
            {
              auth0Id: sub,
            },
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          );
          if (!response.data) {
            navigate("/post-login");
            return;
          }

          const backendRole = normalizeRole(response.data?.roles?.[0]?.name);
          if (backendRole) {
            setRol(backendRole);
            navigate(`/${backendRole}`);
            return;
          }

          navigate("/post-login");
        } else {
          setRol(rol);
          // Si no es cliente, redirijo directo a la ruta del rol
          navigate(`/${rol}`);
        }
      } catch (error: any) {
        if (error.response?.status === 404 && !rol) {
          navigate("/post-login");
        } else {
          console.error("Error al consultar usuario", error);
          navigate("/");
        }
      }
    };

    checkUserInDB();
  }, [isAuthenticated, isLoading, user]);

  return (
    <div className={styles.screenContainer}>
      <section className={styles.screenCard}>
        <h2 className={styles.screenTitle}>Redirigiendo...</h2>
      </section>
    </div>
  );
};
