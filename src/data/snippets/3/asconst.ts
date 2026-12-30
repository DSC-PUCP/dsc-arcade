// why: "as const" vuelve la lista readonly, y un arreglo readonly no tiene push en TypeScript.

const roles = ["admin", "editor"] as const;  @@
type Rol = (typeof roles)[number];

const miRol: Rol = "admin";
const usuarios: string[] = ["Ana"];
usuarios.push("Luis");
roles.push("invitado");  @@
console.log(miRol, usuarios, roles);
