// why: El ; al final deja el for vacío: el cout corre una sola vez.

int i;
for (i = 1; i <= 3; i++);  @@
{
  cout << "Vuelta " << i << endl;
}
// esperado: 3 vueltas
