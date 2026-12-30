// why: "12a" no es un número: int.Parse lanza FormatException. Usa int.TryParse.

string[] textos = { "10", "12a" };
int a = int.Parse(textos[0]);
Console.WriteLine(a);
int b = int.Parse(textos[1]);  @@
Console.WriteLine(a + b);
