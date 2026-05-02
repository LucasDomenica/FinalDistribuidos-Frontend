import interceptorApiClient from "../interceptors/axios.interceptor";
import { ICreatePedidoItem, IPedido, IPlato } from "../types/Restaurant";
import { IUser } from "../types/Users";

export const postLogin = async (
  auth0Id: string,
  email: string,
  name: string,
  nickName: string
) => {
  const body = {
    auth0Id: auth0Id,
    email: email,
    name: name,
    nickName: nickName,
    connection: "google-oauth2",
  };
  const roleClient = await interceptorApiClient.get(
    `/api/admin/roles/getRoleByName?name=Cliente`
  );

  await interceptorApiClient.post("/api/admin/users/createUserClient", {
    ...body,
    roles: [`${roleClient.data.auth0RoleId}`],
  });
};

export const getClientEndpoint = async () => {
  const response = await interceptorApiClient.get("/api/client");
  return response.data;
};
export const getKitchenerEndpoint = async () => {
  const response = await interceptorApiClient.get("/api/kitchener");
  return response.data;
};

export const getPublicEndpoint = async () => {
  const response = await interceptorApiClient.get("/api/public");
  return response.data;
};

export const getBackendUserByAuth0Id = async (auth0Id: string) => {
  const response = await interceptorApiClient.post<IUser>(
    "/api/admin/users/getUserById",
    { auth0Id }
  );
  return response.data;
};

export const getCartaDisponible = async () => {
  const response = await interceptorApiClient.get<IPlato[]>("/api/client/platos");
  return response.data;
};

export const createPedidoCliente = async (
  usuarioId: number,
  mesa: number,
  items: ICreatePedidoItem[]
) => {
  const response = await interceptorApiClient.post<IPedido>("/api/client/pedidos", {
    usuarioId,
    mesa,
    items,
  });
  return response.data;
};

export const getPedidosActivosCocina = async () => {
  const response = await interceptorApiClient.get<IPedido[]>(
    "/api/kitchener/pedidos/activos"
  );
  return response.data;
};

export const cambiarEstadoPedidoCocina = async (
  pedidoId: number,
  estado: "preparando" | "listo"
) => {
  const response = await interceptorApiClient.patch<IPedido>(
    `/api/kitchener/pedidos/${pedidoId}/estado`,
    { estado }
  );
  return response.data;
};

export const getAdminPlatos = async () => {
  const response = await interceptorApiClient.get<IPlato[]>("/api/admin/platos");
  return response.data;
};

export const createAdminPlato = async (plato: Partial<IPlato>) => {
  const response = await interceptorApiClient.post<IPlato>("/api/admin/platos", plato);
  return response.data;
};

export const updateAdminPlato = async (id: number, plato: Partial<IPlato>) => {
  const response = await interceptorApiClient.put<IPlato>(
    `/api/admin/platos/${id}`,
    plato
  );
  return response.data;
};

export const deleteAdminPlato = async (id: number) => {
  await interceptorApiClient.delete(`/api/admin/platos/${id}`);
};

export const getAdminPedidos = async () => {
  const response = await interceptorApiClient.get<IPedido[]>("/api/admin/pedidos");
  return response.data;
};

export const cambiarEstadoPedidoAdmin = async (
  pedidoId: number,
  estado: "pendiente" | "preparando" | "listo" | "entregado"
) => {
  const response = await interceptorApiClient.patch<IPedido>(
    `/api/admin/pedidos/${pedidoId}/estado`,
    { estado }
  );
  return response.data;
};
