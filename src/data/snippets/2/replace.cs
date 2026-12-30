// why: Los strings no cambian: Replace devuelve uno nuevo. Falta frase = frase.Replace(...).

string frase = "Odio los lunes";
frase.Replace("Odio", "Amo");  @@
Console.WriteLine(frase); // esperado: Amo los lunes
