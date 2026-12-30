// why: Atoi devuelve dos valores, el número y el error: edad, err := strconv.Atoi(texto).

texto := "20"
edad := strconv.Atoi(texto)  @@
fmt.Println("Tienes", edad, "años")
