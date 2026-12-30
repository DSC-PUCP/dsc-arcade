// why: Al case 1 le falta break: también se ejecuta el case 2.

int dia = 1;
switch (dia) {
  case 1: System.out.println("Lunes");  @@
  case 2: System.out.println("Martes"); break;
  default: System.out.println("Otro día"); break;
}
