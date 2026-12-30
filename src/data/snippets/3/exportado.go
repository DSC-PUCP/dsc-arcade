// why: json solo ve campos que empiezan con mayúscula. Debe ser Nombre.

type Alumno struct {
	nombre string  @@
	Edad   int
}

func main() {
	datos, _ := json.Marshal(Alumno{"Ana", 20})
	fmt.Println(string(datos)) // imprime {"Edad":20}
}
