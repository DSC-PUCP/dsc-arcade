// why: Con var el tipo se deduce del valor, así que hay que dárselo: var puntos = 0;

string jugador = "Ana";
var puntos;  @@
puntos = 120;
Console.WriteLine($"{jugador}: {puntos}");
