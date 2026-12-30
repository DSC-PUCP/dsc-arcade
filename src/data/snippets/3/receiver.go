// why: Recibe una copia, así que el original no cambia. Debe ser puntero: (c *Contador).

type Contador struct{ n int }

func (c Contador) Sumar() { c.n++ }  @@

func main() {
	c := Contador{}
	c.Sumar()
	c.Sumar()
	fmt.Println(c.n) // esperado: 2
}
