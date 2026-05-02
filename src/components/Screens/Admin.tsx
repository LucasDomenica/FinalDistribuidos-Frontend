import { useEffect, useState } from "react";
import { Button } from "../ui/Button/Button";
import { SectionUsers } from "../ui/sections/SectionUsers/SectionUsers";
import { SectionRoles } from "../ui/sections/SectionRoles/SectionRoles";
import styles from "./Admin.module.css";
import screenStyles from "./Screens.module.css";
import {
  cambiarEstadoPedidoAdmin,
  createAdminPlato,
  deleteAdminPlato,
  getAdminPedidos,
  getAdminPlatos,
  updateAdminPlato,
} from "../../http";
import { IPedido, IPlato } from "../../types/Restaurant";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

export const Admin = () => {
  const navigate = useNavigate();
  const [section, setSetcion] = useState<"users" | "roles" | "platos" | "pedidos">("users");
  const [platos, setPlatos] = useState<IPlato[]>([]);
  const [pedidos, setPedidos] = useState<IPedido[]>([]);

  const loadPlatos = async () => setPlatos(await getAdminPlatos());
  const loadPedidos = async () => setPedidos(await getAdminPedidos());

  useEffect(() => {
    if (section === "platos") loadPlatos();
    if (section === "pedidos") loadPedidos();
  }, [section]);

  const handleCreatePlato = async () => {
    const nombre = window.prompt("Nombre del plato:");
    const categoria = window.prompt("Categoria (Entrada|Principal|Postre|Bebida):");
    const precio = window.prompt("Precio:");
    if (!nombre || !categoria || !precio) return;
    await createAdminPlato({
      nombre,
      categoria: categoria as IPlato["categoria"],
      precio: Number(precio),
      descripcion: "",
      disponible: true,
    });
    await loadPlatos();
  };

  const handleToggleDisponible = async (plato: IPlato) => {
    await updateAdminPlato(plato.id, {
      nombre: plato.nombre,
      descripcion: plato.descripcion,
      categoria: plato.categoria,
      precio: plato.precio,
      disponible: !plato.disponible,
    });
    await loadPlatos();
  };

  const handleDeletePlato = async (id: number) => {
    if (!window.confirm("Deseas eliminar este plato?")) return;
    await deleteAdminPlato(id);
    await loadPlatos();
  };

  const handleEstadoPedido = async (pedidoId: number, estado: IPedido["estado"]) => {
    await cambiarEstadoPedidoAdmin(pedidoId, estado);
    await loadPedidos();
    Swal.fire("Actualizado", "Estado del pedido actualizado", "success");
  };

  return (
    <div className={styles.adminContainer}>
      <div className={styles.adminHeader}>
        <h1 className={styles.adminTitle}>Panel de administracion</h1>
        <div className={styles.tabs}>
          <Button text="Usuarios" onClickFn={() => setSetcion("users")} />
          <Button text="Roles" onClickFn={() => setSetcion("roles")} />
          <Button text="Platos" onClickFn={() => setSetcion("platos")} />
          <Button text="Pedidos" onClickFn={() => setSetcion("pedidos")} />
          <Button text="Ir a Cocinero" onClickFn={() => navigate("/Cocinero")} />
          <Button text="Ir a Mesero" onClickFn={() => navigate("/Mesero")} />
        </div>
      </div>
      <div className={styles.content}>
        {section === "users" && <SectionUsers />}
        {section === "roles" && <SectionRoles />}
        {section === "platos" && (
          <section className={screenStyles.screenCard}>
            <h3 className={screenStyles.subtitle}>Gestion de carta</h3>
            <div className={screenStyles.actionsRow}>
              <Button text="+ Agregar plato" onClickFn={handleCreatePlato} />
            </div>
            <div className={screenStyles.grid}>
              {platos.map((plato) => (
                <article key={plato.id} className={screenStyles.itemCard}>
                  <strong>{plato.nombre}</strong>
                  <span className={screenStyles.muted}>{plato.categoria}</span>
                  <span>${plato.precio}</span>
                  <span>Disponible: {plato.disponible ? "Si" : "No"}</span>
                  <div className={screenStyles.actionsRow}>
                    <Button
                      text={plato.disponible ? "Desactivar" : "Activar"}
                      onClickFn={() => handleToggleDisponible(plato)}
                    />
                    <Button
                      text="Eliminar"
                      onClickFn={() => handleDeletePlato(plato.id)}
                    />
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
        {section === "pedidos" && (
          <section className={screenStyles.screenCard}>
            <h3 className={screenStyles.subtitle}>Comandas del sistema</h3>
            <div className={screenStyles.grid}>
              {pedidos.map((pedido) => (
                <article key={pedido.id} className={screenStyles.itemCard}>
                  <strong>Pedido #{pedido.id} - Mesa {pedido.mesa}</strong>
                  <span>Estado: {pedido.estado}</span>
                  <span>Total: ${pedido.total}</span>
                  <span className={screenStyles.muted}>
                    {pedido.items.map((it) => `${it.plato.nombre} x${it.cantidad}`).join(" | ")}
                  </span>
                  <div className={screenStyles.actionsRow}>
                    <Button
                      text="Pendiente"
                      onClickFn={() => handleEstadoPedido(pedido.id, "pendiente")}
                    />
                    <Button
                      text="Preparando"
                      onClickFn={() => handleEstadoPedido(pedido.id, "preparando")}
                    />
                    <Button
                      text="Listo"
                      onClickFn={() => handleEstadoPedido(pedido.id, "listo")}
                    />
                    <Button
                      text="Entregado"
                      onClickFn={() => handleEstadoPedido(pedido.id, "entregado")}
                    />
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
