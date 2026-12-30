// why: j es una copia de cada elemento. Para modificar el original: jugadores[i].vidas = 3.

type Jugador struct{ vidas int }

func main() {
	jugadores := []Jugador{{0}, {1}}
	for _, j := range jugadores {
		j.vidas = 3  @@
	}
	fmt.Println(jugadores) // esperado: [{3} {3}]
}
