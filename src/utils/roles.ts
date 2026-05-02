export const normalizeRole = (rawRole?: string | null): string | null => {
  if (!rawRole) return null;

  const role = rawRole.trim().toLowerCase();
  const map: Record<string, string> = {
    admin: "Administrador",
    administrador: "Administrador",
    cocinero: "Cocinero",
    cliente: "Cliente",
    mesero: "Mesero",
  };

  return map[role] || rawRole;
};

