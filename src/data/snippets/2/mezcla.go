// why: Go no mezcla int con float64. Hay que convertir: float64(cantidad) * precio.

cantidad := 3
precio := 2.5
total := cantidad * precio  @@
fmt.Println("Total:", total)
