// why: 19.90 es double y no se convierte solo a decimal. Falta el sufijo m: 19.90m.

int cantidad = 3;
decimal descuento = 5;
decimal precio = 19.90;  @@
decimal total = cantidad * precio - descuento;
Console.WriteLine(total);
