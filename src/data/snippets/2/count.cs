// why: Una List no tiene Length (eso es de los arreglos). Se usa Count.

var invitados = new List<string> { "Ana", "Luis" };
invitados.Add("Rosa");
int total = invitados.Length;  @@
Console.WriteLine("Total: " + total);
