import { useAuth0 } from "@auth0/auth0-react";
import { useEffect, useMemo, useState } from "react";
import Swal from "sweetalert2";
import {
  createPedidoCliente,
  getBackendUserByAuth0Id,
  getCartaDisponible,
} from "../../http";
import { Button } from "../ui/Button/Button";
import styles from "./Screens.module.css";
import { IPlato } from "../../types/Restaurant";
import { IUser } from "../../types/Users";

export const ClienteScreen = () => {
  const { user } = useAuth0();
  const [platos, setPlatos] = useState<IPlato[]>([]);
  const [cantidades, setCantidades] = useState<Record<number, number>>({});
  const [mesa, setMesa] = useState<number>(1);
  const [usuarioDb, setUsuarioDb] = useState<IUser | null>(null);

  const loadData = async () => {
    if (!user?.sub) return;
    const [carta, usuarioBackend] = await Promise.all([
      getCartaDisponible(),
      getBackendUserByAuth0Id(user.sub),
    ]);
    setPlatos(carta);
    setUsuarioDb(usuarioBackend);
  };

  useEffect(() => {
    loadData();
  }, [user?.sub]);

  const total = useMemo(() => {
    return platos.reduce((acc, plato) => {
      const qty = cantidades[plato.id] || 0;
      return acc + qty * plato.precio;
    }, 0);
  }, [cantidades, platos]);

  const handleQty = (platoId: number, next: number) => {
    setCantidades((prev) => ({
      ...prev,
      [platoId]: Math.max(0, next),
    }));
  };

  const handleCrearPedido = async () => {
    try {
      if (!usuarioDb?.id) {
        Swal.fire("Error", "No se encontro el usuario en base de datos", "error");
        return;
      }

      const items = Object.entries(cantidades)
        .filter(([, qty]) => qty > 0)
        .map(([platoId, qty]) => ({
          platoId: Number(platoId),
          cantidad: qty,
        }));

      if (!items.length) {
        Swal.fire("Atencion", "Selecciona al menos un plato", "warning");
        return;
      }

      const pedido = await createPedidoCliente(usuarioDb.id, mesa, items);
      setCantidades({});
      Swal.fire(
        "Pedido enviado",
        `Pedido #${pedido.id} enviado para mesa ${pedido.mesa}`,
        "success"
      );
    } catch (error) {
      Swal.fire("Error", "No se pudo crear el pedido", "error");
    }
  };

  return (
    <div className={styles.screenContainer}>
      <section className={styles.screenCard}>
        <h1 className={styles.screenTitle}>Panel de cliente</h1>
        <p className={styles.screenDescription}>
          Selecciona cantidades de la carta y envia tu pedido a cocina.
        </p>
        <div className={styles.qtyRow}>
          <label>Mesa:</label>
          <input
            className={styles.numberInput}
            type="number"
            min={1}
            max={15}
            value={mesa}
            onChange={(e) => setMesa(Number(e.target.value))}
          />
        </div>
        <h3 className={styles.subtitle}>Carta disponible</h3>
        <div className={styles.grid}>
          {platos.map((plato) => (
            <article key={plato.id} className={styles.itemCard}>
              <strong>{plato.nombre}</strong>
              <span className={styles.muted}>{plato.categoria}</span>
              <span className={styles.muted}>{plato.descripcion}</span>
              <span>${plato.precio}</span>
              <div className={styles.qtyRow}>
                <Button
                  text="-"
                  onClickFn={() => handleQty(plato.id, (cantidades[plato.id] || 0) - 1)}
                />
                <span>{cantidades[plato.id] || 0}</span>
                <Button
                  text="+"
                  onClickFn={() => handleQty(plato.id, (cantidades[plato.id] || 0) + 1)}
                />
              </div>
            </article>
          ))}
        </div>
        <div className={styles.actionsRow}>
          <Button onClickFn={handleCrearPedido} text={`Enviar pedido ($${total})`} />
        </div>
      </section>
    </div>
  );
};
