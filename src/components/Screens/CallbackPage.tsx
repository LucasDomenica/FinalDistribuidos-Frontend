// components/Screens/CallbackPage.tsx
import { useEffect } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { useNavigate } from "react-router-dom";
import styles from "./Screens.module.css";

export const CallbackPage = () => {
  const { isLoading, error, isAuthenticated } = useAuth0();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      navigate("/login-redirect");
    }
    if (error) {
      console.error("Auth0 error:", error);
    }
  }, [isLoading, isAuthenticated, error, navigate]);

  return (
    <div className={styles.screenContainer}>
      <section className={styles.screenCard}>
        <h2 className={styles.screenTitle}>Procesando inicio de sesion...</h2>
      </section>
    </div>
  );
};
