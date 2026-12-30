// why: "mouse" no existe: leerlo para sumarle 5 lanza KeyNotFoundException. Usa TryGetValue.

var stock = new Dictionary<string, int>
{
    ["teclado"] = 10,
    ["monitor"] = 4,
};
stock["teclado"] += 5;
stock["mouse"] += 5;  @@
Console.WriteLine(stock.Count);
