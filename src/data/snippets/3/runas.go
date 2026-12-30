// why: len cuenta bytes, y ñ y ú ocupan 2 cada una. Usa utf8.RuneCountInString(palabra).

palabra := "ñandú"
letras := len(palabra)  @@
fmt.Println(palabra, "tiene", letras, "letras")
// esperado: 5, pero imprime 7
