// why: OrderBy no ordena la lista original, devuelve otra. Usa puntajes.Sort() o guarda el resultado.

var puntajes = new List<int> { 50, 10, 30 };
puntajes.Add(20);
puntajes.OrderBy(p => p);  @@
Console.WriteLine(string.Join(", ", puntajes));
// esperado: 10, 20, 30, 50
