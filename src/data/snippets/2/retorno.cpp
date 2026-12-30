// why: Calcula la suma pero no la devuelve: falta return a + b.

int sumar(int a, int b) {
  a + b;  @@
}

int main() {
  cout << sumar(2, 3) << endl; // esperado: 5
}
