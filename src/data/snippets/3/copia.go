// why: Los dos slices comparten los mismos datos. Para copiar: slices.Clone(original).

original := []int{1, 2, 3}
copia := original  @@
copia[0] = 99
fmt.Println(original) // esperado: [1 2 3]
