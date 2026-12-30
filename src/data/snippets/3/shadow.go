// why: := crea otra variable dentro del if. Para cambiar la de afuera se usa =.

total, descuento := 150, 0
if total > 100 {
	descuento := 20  @@
	fmt.Println("¡Promo aplicada!", descuento)
}
fmt.Println("A pagar:", total-descuento) // esperado: 130
