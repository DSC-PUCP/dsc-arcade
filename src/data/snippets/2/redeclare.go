// why: total ya existe: para cambiar su valor se usa =, no :=.

precio := 50
total := precio * 2
fmt.Println("Sin descuento:", total)
total := total - 10  @@
fmt.Println("Con descuento:", total)
