// why: En arreglos, equals compara referencias. Para el contenido: Arrays.equals(a, b).

int[] a = {1, 2, 3};
int[] b = {1, 2, 3};
if (a.equals(b)) {  @@
  System.out.println("Son iguales");
} else {
  System.out.println("Son distintos"); // 🤔
}
