import { useEffect, useMemo, useState } from "react";
import { Button } from "../ui/Button/Button";
import styles from "./Screens.module.css";
import { IPedido } from "../../types/Restaurant";
import { cambiarEstadoPedidoAdmin, getAdminPedidos } from "../../http";
import Swal from "sweetalert2";

export const Mesero = () => {
  const [pedidos, setPedidos] = useState<IPedido[]>([]);

  const loadPedidos = async () => {
    const data = await getAdminPedidos();
    setPedidos(data);
  };

  useEffect(() => {
    loadPedidos();
  }, []);

  const pedidosActivos = useMemo(
    () => pedidos.filter((p) => p.estado !== "entregado"),
    [pedidos]
  );
  const historial = useMemo(
    () => pedidos.filter((p) => p.estado === "entregado"),
    [pedidos]
  );

  const marcarEntregado = async (pedidoId: number) => {
    try {
      await cambiarEstadoPedidoAdmin(pedidoId, "entregado");
      await loadPedidos();
      Swal.fire("Listo", "Pedido marcado como entregado", "success");
    } catch {
      Swal.fire("Error", "No se pudo actualizar el pedido", "error");
    }
  };

  return (
    <div className={styles.screenContainer}>
      <section className={styles.screenCard}>
        <h1 className={styles.screenTitle}>Panel de mesero</h1>
        <p className={styles.screenDescription}>
          Visualiza pedidos no entregados y marca como entregado cuando cocina lo
          deja listo.
        </p>

        <h3 className={styles.subtitle}>Pedidos activos</h3>
        <div className={styles.grid}>
          {pedidosActivos.map((pedido) => (
            <article className={styles.itemCard} key={pedido.id}>
              <strong>Mesa #{pedido.mesa}</strong>
              <span>Estado: {pedido.estado}</span>
              <span className={styles.muted}>
                {pedido.items.map((it) => `${it.plato.nombre} x${it.cantidad}`).join(" | ")}
              </span>
              <div className={styles.actionsRow}>
                <Button
                  text={
                    pedido.estado === "listo"
                      ? "Marcar como entregado"
                      : "Aguardando cocina"
                  }
                  onClickFn={() =>
                    pedido.estado === "listo" ? marcarEntregado(pedido.id) : null
                  }
                />
              </div>
            </article>
          ))}
        </div>

        <h3 className={styles.subtitle}>Historial entregado</h3>
        <div className={styles.grid}>
          {historial.map((pedido) => (
            <article className={styles.itemCard} key={pedido.id}>
              <strong>Pedido #{pedido.id}</strong>
              <span>Mesa {pedido.mesa}</span>
              <span>Total: ${pedido.total}</span>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};

