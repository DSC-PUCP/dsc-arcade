// why: Con Integer, == compara referencias, no valores. Debe ser a.equals(b).

Integer a = 1000;
Integer b = 1000;
if (a == b) {  @@
  System.out.println("Son iguales");
} else {
  System.out.println("Son distintos"); // 🤔
}
