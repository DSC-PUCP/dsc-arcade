// why: Borrar dentro de un for-each invalida el recorrido. Usa erase_if(notas, ...).

vector<int> notas = {8, 15, 9, 18};
for (int nota : notas) {
  if (nota == 9) {
    notas.erase(notas.begin() + 2);  @@
  }
}
cout << notas.size() << endl;
