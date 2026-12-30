// why: La variable "y" no existe; la variable declarada es "x".

#include <stdio.h>
int main() {
  int x = 10;
  printf("x vale %d\n", y);  @@
  return 0;
}
