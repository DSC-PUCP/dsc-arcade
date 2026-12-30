// why: Falta el $ antes de las comillas: sin él se imprime {nombre} literal.

string nombre = "Ana";
int puntos = 120;
Console.WriteLine($"Jugador: {nombre}");
Console.WriteLine("{nombre} hizo {puntos} puntos");  @@
