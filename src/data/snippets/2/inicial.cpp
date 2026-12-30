// why: suma no tiene valor inicial: arranca con basura. Debe ser int suma = 0.

int suma;  @@
for (int i = 1; i <= 3; i++) {
  suma += i;
}
cout << suma << endl; // esperado: 6
