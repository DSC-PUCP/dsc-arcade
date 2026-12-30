// why: Console.ReadLine() devuelve string. Hay que convertirlo: int.Parse(Console.ReadLine()).

Console.Write("¿Cuántos años tienes? ");
int edad = Console.ReadLine();  @@
if (edad >= 18)
{
    Console.WriteLine("Puedes pasar");
}
