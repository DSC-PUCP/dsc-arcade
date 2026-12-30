// why: Al case 1 le falta break. C# no permite caer al siguiente case.

int dia = 1;
switch (dia)
{
    case 1: Console.WriteLine("Lunes");  @@
    case 2: Console.WriteLine("Martes"); break;
    default: Console.WriteLine("Otro día"); break;
}
