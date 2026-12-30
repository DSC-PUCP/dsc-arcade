// why: No copia: las dos variables son la misma lista. Usa new List<int>(original).

var original = new List<int> { 1, 2, 3 };
var copia = original;  @@
copia.Add(4);
Console.WriteLine(original.Count); // esperado: 3
