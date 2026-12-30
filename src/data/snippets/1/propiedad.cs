// why: Length es una propiedad, no un método: va sin paréntesis.

string palabra = "murciélago";
int letras = palabra.Length();  @@
Console.WriteLine($"{palabra} tiene {letras} letras");
