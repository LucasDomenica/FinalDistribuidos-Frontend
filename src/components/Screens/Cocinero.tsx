import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import {
  cambiarEstadoPedidoCocina,
  getKitchenerEndpoint,
  getPedidosActivosCocina,
} from "../../http";
import { Button } from "../ui/Button/Button";
import styles from "./Screens.module.css";
import { IPedido } from "../../types/Restaurant";

export const Cocinero = () => {
  const [pedidos, setPedidos] = useState<IPedido[]>([]);

  const loadPedidos = async () => {
    const data = await getPedidosActivosCocina();
    setPedidos(data);
  };

  useEffect(() => {
    loadPedidos();
  }, []);

  const handleEndpointKitchener = async () => {
    try {
      await getKitchenerEndpoint();
      Swal.fire({
        icon: "success",
        title: "¡Éxito!",
        text: "Se obtuvo el endpoint correctamente.",
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "No se pudo obtener el endpoint.",
      });
    }
  };

  const handleEstado = async (
    pedidoId: number,
    estado: "preparando" | "listo"
  ) => {
    try {
      await cambiarEstadoPedidoCocina(pedidoId, estado);
      await loadPedidos();
    } catch {
      Swal.fire("Error", "No se pudo actualizar el estado", "error");
    }
  };

  return (
    <div className={styles.screenContainer}>
      <section className={styles.screenCard}>
        <h1 className={styles.screenTitle}>Panel de cocinero</h1>
        <p className={styles.screenDescription}>
          Gestiona pedidos activos: pendiente y preparando.
        </p>
        <h3 className={styles.subtitle}>Pedidos activos</h3>
        <div className={styles.grid}>
          {pedidos.map((pedido) => (
            <article className={styles.itemCard} key={pedido.id}>
              <strong>Mesa #{pedido.mesa}</strong>
              <span className={styles.muted}>Pedido #{pedido.id}</span>
              <span>Estado: {pedido.estado}</span>
              <span>Total: ${pedido.total}</span>
              <span className={styles.muted}>
                {pedido.items.map((it) => `${it.plato.nombre} x${it.cantidad}`).join(" | ")}
              </span>
              <div className={styles.actionsRow}>
                <Button
                  text="En preparación"
                  onClickFn={() => handleEstado(pedido.id, "preparando")}
                />
                <Button text="Listo" onClickFn={() => handleEstado(pedido.id, "listo")} />
              </div>
            </article>
          ))}
        </div>
        <div className={styles.actionsRow}>
          <Button
            onClickFn={handleEndpointKitchener}
            text="Llamar endpoint de cocinero"
          />
        </div>
      </section>
    </div>
  );
};
