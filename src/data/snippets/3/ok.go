// why: ok es true cuando la clave SÍ existe. Debe ser if !ok.

edades := map[string]int{"Ana": 20}
edad, ok := edades["Ana"]
if ok {  @@
	fmt.Println("Ana no está registrada")
	return
}
fmt.Println("Edad:", edad)
