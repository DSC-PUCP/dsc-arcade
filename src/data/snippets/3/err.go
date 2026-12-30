// why: La condición está al revés: hay error cuando err != nil.

edad, err := strconv.Atoi("20")
if err == nil {  @@
	fmt.Println("Eso no es un número:", err)
	return
}
fmt.Println("Tienes", edad, "años")
