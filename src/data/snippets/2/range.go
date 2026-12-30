// why: Con una sola variable, range da el índice. Para el valor: for _, n := range nums.

nums := []int{10, 20, 30}
suma := 0
for n := range nums {  @@
	suma += n
}
fmt.Println(suma) // esperado: 60
