// why: IGV es const: su valor no se puede cambiar.

const double IGV = 0.18;  @@
double precio = 100;
precio = 200;
IGV = 0.10;  @@
Console.WriteLine(precio * (1 + IGV));
