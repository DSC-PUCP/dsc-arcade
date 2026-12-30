// why: Un string de Go no puede ser nil. Sin valor es "".

var nombre string = "Ana"
var apodo string = nil  @@
fmt.Println(nombre, apodo)
