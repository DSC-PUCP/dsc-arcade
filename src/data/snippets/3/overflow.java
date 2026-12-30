// why: Se multiplica como int y se desborda. Con 30L se calcula como long.

// milisegundos que hay en 30 días
int dias = 30;
long ms = 30 * 24 * 60 * 60 * 1000;  @@
System.out.println(dias + " días = " + ms + " ms");
// imprime un número negativo
