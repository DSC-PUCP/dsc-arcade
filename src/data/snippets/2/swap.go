// why: a ya fue sobrescrita: los dos quedan iguales. En Go se hace a, b = b, a.

a, b := 1, 2
fmt.Println(a, b)
// intercambiar los valores
a = b  @@
b = a  @@
fmt.Println(a, b) // esperado: 2 1
