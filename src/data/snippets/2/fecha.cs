// why: AddDays devuelve otra fecha, no cambia la original. Falta entrega = entrega.AddDays(5).

var entrega = new DateTime(2027, 1, 10);
// el profe dio 5 días más
entrega.AddDays(5);  @@
Console.WriteLine($"Entrega: día {entrega.Day}");
// esperado: 15
