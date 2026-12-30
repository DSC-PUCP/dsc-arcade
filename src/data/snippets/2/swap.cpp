// why: a ya fue sobrescrita: los dos quedan con el mismo valor. Usa una variable auxiliar o swap(a, b).

int a = 1, b = 2;
cout << a << " " << b << endl;
// intercambiar los valores
a = b;  @@
b = a;  @@
cout << a << " " << b << endl; // esperado: 2 1
