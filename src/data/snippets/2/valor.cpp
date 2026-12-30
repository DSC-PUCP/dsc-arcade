// why: Recibe una copia, así que el original no cambia. Debe ser por referencia: int& n.

void duplicar(int n) {  @@
  n *= 2;
}

int main() {
  int puntos = 10;
  duplicar(puntos);
  cout << puntos << endl; // esperado: 20
}
