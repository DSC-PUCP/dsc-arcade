// why: ToUpper es un método: le faltan los paréntesis, nombre.ToUpper().

string nombre = "ana";
int letras = nombre.Length;
string grito = nombre.ToUpper;  @@
Console.WriteLine($"{grito} ({letras})");
