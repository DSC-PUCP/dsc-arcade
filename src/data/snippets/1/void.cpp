// why: Devuelve un número, así que el tipo debe ser int, no void.

void doble(int n) {  @@
  return n * 2;  @@
}

int main() {
  cout << doble(4) << endl;
}
