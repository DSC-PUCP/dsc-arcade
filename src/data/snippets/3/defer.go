// why: defer se ejecuta al final de la función, así que "Abriendo" sale después de "Leyendo".

func main() {
	defer fmt.Println("Abriendo archivo")  @@
	fmt.Println("Leyendo datos")
	fmt.Println("Procesando")
}
// esperado: Abriendo, Leyendo, Procesando
