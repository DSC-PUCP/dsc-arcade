// why: Si no encuentra nada, FirstOrDefault devuelve null y .Length revienta. Usa hallado?.Length.

var nombres = new List<string> { "Ana", "Luis" };
string? hallado = nombres.FirstOrDefault(n => n == "Rosa");
Console.WriteLine("Búsqueda terminada");
Console.WriteLine(hallado.Length);  @@
