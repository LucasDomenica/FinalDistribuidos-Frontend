import { useAuth0 } from "@auth0/auth0-react";
import { Button } from "../ui/Button/Button";
import styles from "./Screens.module.css";

export const Home = () => {
  const { isAuthenticated, loginWithRedirect } = useAuth0();

  return (
    <div className={styles.heroWrapper}>
      <section className={styles.heroCard}>
        <h1 className={styles.heroTitle}>Bienvenidos a FinalRoti</h1>
        <p className={styles.heroText}>
          Sistema interno para la gestion del restaurante. Inicia sesion para
          acceder a las vistas por rol.
        </p>
        <div className={styles.actionsRow}>
          {!isAuthenticated && (
            <Button
              onClickFn={() => loginWithRedirect()}
              text="Iniciar sesion"
            />
          )}
        </div>
      </section>
    </div>
  );
};
