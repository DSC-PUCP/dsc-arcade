// why: Falta await en fetch: res es una Promise y no tiene .json() todavía.

async function cargarUsuario(id: number) {
  const res = fetch(`/api/usuarios/${id}`);  @@
  const data = await res.json();
  return data;
}
