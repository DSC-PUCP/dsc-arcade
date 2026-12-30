// why: Si a es mayor debe devolver a, no b.

func mayor(a, b int) int {
	if a > b {
		return b  @@
	}
	return b
}

func main() {
	fmt.Println(mayor(9, 4)) // esperado: 9
}
