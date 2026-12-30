// why: Así el mapa es nil y escribir en él causa panic. Hay que crearlo con make(map[string]int).

var edades map[string]int  @@
nombres := []string{"Ana", "Luis"}
for i, nombre := range nombres {
	edades[nombre] = 20 + i  @@
}
fmt.Println(edades)
