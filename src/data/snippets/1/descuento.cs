// why: precio * 0.2 es el descuento, no el precio final. Debe ser precio * 0.8.

// 20% de descuento
double precio = 100;
double final = precio * 0.2;  @@
Console.WriteLine("Pagas: " + final); // esperado: 80
