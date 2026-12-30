// why: Un int? puede ser null y no entra directo en un int. Usa descuento ?? 0.

int precio = 50;
int? descuento = null;
int rebaja = descuento;  @@
Console.WriteLine(precio - rebaja);
