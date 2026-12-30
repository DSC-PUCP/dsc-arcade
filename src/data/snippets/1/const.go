// why: IGV es const: su valor no se puede cambiar.

const IGV = 0.18  @@
precio := 100.0
precio = 200
IGV = 0.10  @@
fmt.Println(precio * (1 + IGV))
