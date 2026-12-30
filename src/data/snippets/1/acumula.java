// why: suma = n reemplaza el valor en cada vuelta. Debe ser suma += n.

int[] nums = {10, 20, 30};
int suma = 0;
for (int n : nums) {
  suma = n;  @@
}
System.out.println(suma); // esperado: 60
