// why: Todas comparten la misma i, que termina en 3. Hay que copiarla: int n = i; dentro del for.

var acciones = new List<Action>();
for (int i = 0; i < 3; i++)
{
    acciones.Add(() => Console.WriteLine(i));  @@
}
foreach (var accion in acciones) accion();
// esperado: 0, 1, 2
