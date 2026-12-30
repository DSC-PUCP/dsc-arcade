// why: "Ana" solo tiene 3 letras: pedir 10 lanza una excepción.

string nombre = "Ana";
string corto = nombre.Substring(0, 2);
string largo = nombre.Substring(0, 10);  @@
Console.WriteLine($"{corto} {largo}");
