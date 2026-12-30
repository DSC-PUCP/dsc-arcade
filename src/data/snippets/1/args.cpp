// why: La función necesita base y altura, pero solo recibe un argumento.

int area(int base, int altura) {
  return base * altura;
}

int main() {
  cout << area(5, 2) << endl;
  cout << area(5) << endl;  @@
}
