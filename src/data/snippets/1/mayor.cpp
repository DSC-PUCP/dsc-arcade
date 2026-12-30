// why: Si a es mayor debe devolver a, no b.

int mayor(int a, int b) {
  if (a > b) return b;  @@
  else return b;
}

int main() {
  cout << mayor(9, 4) << endl; // esperado: 9
}
