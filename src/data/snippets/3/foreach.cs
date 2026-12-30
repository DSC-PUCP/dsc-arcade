// why: No se puede modificar una lista mientras se recorre con foreach. Usa RemoveAll.

var notas = new List<int> { 8, 15, 9, 18 };
foreach (int nota in notas)
{
    if (nota < 11)
        notas.Remove(nota);  @@
}
Console.WriteLine(notas.Count);
