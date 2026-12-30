// why: a / b entre enteros da 3. Hay que convertir: (float) a / b.

#include <stdio.h>
int main() {
  int a = 7, b = 2;
  float div = a / b;  @@
  printf("%.1f\n", div); // esperado 3.5
  return 0;
}
