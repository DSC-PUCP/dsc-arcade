// why: Con <= se lee frutas[3], que no existe. Debe ser <.

string[] frutas = { "mango", "palta", "uva" };
for (int i = 0; i <= frutas.Length; i++)  @@
{
    Console.WriteLine(frutas[i]);
}
