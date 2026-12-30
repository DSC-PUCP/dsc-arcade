// why: append devuelve un slice nuevo. Hay que guardarlo: lista = append(lista, "pan").

lista := []string{"leche", "huevos"}
append(lista, "pan")  @@
fmt.Println(len(lista), "productos")
