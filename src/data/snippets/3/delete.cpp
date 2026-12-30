// why: Lo que se reserva con new[] se libera con delete[], no con delete.

int n = 5;
int* notas = new int[n];
for (int i = 0; i < n; i++) {
  notas[i] = 20;
}
cout << notas[0] << endl;
delete notas;  @@
