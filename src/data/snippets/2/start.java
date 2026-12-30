// why: El bucle empieza en 1 y se salta nums[0]. Debe empezar en 0.

int[] nums = {4, 8, 15, 16, 23, 42};
int suma = 0;
for (int i = 1; i < nums.length; i++) {  @@
  suma += nums[i];
}
System.out.println(suma); // esperado: 108
