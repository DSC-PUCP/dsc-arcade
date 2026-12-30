// why: IGV es final: su valor no se puede cambiar.

final double IGV = 0.18;  @@
double precio = 100;
precio = 200;
IGV = 0.10;  @@
System.out.println(precio * (1 + IGV));
