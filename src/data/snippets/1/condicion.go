// why: En Go un número no sirve como condición. Debe ser if vidas > 0.

vidas := 3
if vidas {  @@
	fmt.Println("Sigues jugando")
}
fmt.Println("Vidas:", vidas)
