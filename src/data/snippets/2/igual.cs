// why: Un solo = asigna y da un string, no un bool. Para comparar se usa ==.

string clave = "1234";
Console.WriteLine("Verificando...");
if (clave = "1234")  @@
{
    Console.WriteLine("Acceso concedido");
}
