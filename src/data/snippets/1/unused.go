// why: En Go, declarar una variable y no usarla es un error de compilación.

func main() {
	nombre := "Ana"
	ciudad := "Lima"
	edad := 20  @@
	fmt.Println(nombre, "vive en", ciudad)
}
