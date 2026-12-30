// why: El arreglo tiene índices 0..2; con i <= 3 se lee fuera de memoria.

int main() {
  int notas[3] = {14, 17, 19};
  for (int i = 0; i <= 3; i++) {  @@
    cout << notas[i] << endl;
  }
  return 0;
}
