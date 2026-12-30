// why: El último está en Length - 1. La posición 3 no existe.

int[] notas = { 14, 17, 19 };
int primera = notas[0];
int ultima = notas[notas.Length];  @@
Console.WriteLine($"{primera} y {ultima}");
