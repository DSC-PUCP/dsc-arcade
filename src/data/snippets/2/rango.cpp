// why: 0 <= nota da 1 o 0, que siempre es <= 20. Debe ser nota >= 0 && nota <= 20.

int nota = 50;
if (0 <= nota <= 20) {  @@
  cout << "Nota válida" << endl;
} else {
  cout << "Nota inválida" << endl;
}
