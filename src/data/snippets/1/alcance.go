// why: mensaje solo existe dentro de las llaves del if. Hay que declararlo antes.

puntos := 120
if puntos > 100 {
	mensaje := "¡Récord!"  @@
	fmt.Println(mensaje)
}
fmt.Println("Repito:", mensaje)  @@
