// why: Divide como enteros y recién después convierte. Debe ser float64(suma) / float64(len(notas)).

notas := []int{15, 16}
suma := 0
for _, n := range notas {
	suma += n
}
promedio := float64(suma / len(notas))  @@
fmt.Println(promedio) // esperado: 15.5
