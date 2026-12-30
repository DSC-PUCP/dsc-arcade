// why: total se usa antes de declararse. Esta línea debe ir al final.

int precio = 50;
int cantidad = 3;
Console.WriteLine("Total: " + total);  @@
int total = precio * cantidad;
