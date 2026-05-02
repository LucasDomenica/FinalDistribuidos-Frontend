export type CategoriaPlato = "Entrada" | "Principal" | "Postre" | "Bebida";
export type EstadoPedido = "pendiente" | "preparando" | "listo" | "entregado";

export interface IPlato {
  id: number;
  nombre: string;
  descripcion?: string;
  categoria: CategoriaPlato;
  precio: number;
  disponible: boolean;
  deleted: boolean;
}

export interface IPedidoItem {
  id: number;
  cantidad: number;
  precioUnitario: number;
  notas?: string;
  plato: IPlato;
}

export interface IPedido {
  id: number;
  mesa: number;
  estado: EstadoPedido;
  total: number;
  usuario: {
    id: number;
    name: string;
    userEmail: string;
  };
  items: IPedidoItem[];
}

export interface ICreatePedidoItem {
  platoId: number;
  cantidad: number;
  notas?: string;
}
