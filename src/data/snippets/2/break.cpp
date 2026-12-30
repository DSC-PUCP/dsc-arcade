// why: Al case 1 le falta break: también se ejecuta el case 2.

int dia = 1;
switch (dia) {
  case 1: cout << "Lunes" << endl;  @@
  case 2: cout << "Martes" << endl; break;
  default: cout << "Otro día" << endl; break;
}
