// why: Los genéricos no aceptan tipos primitivos. Debe ser List<Integer>.

String curso = "Redes";
List<int> notas = new ArrayList<>();  @@
notas.add(15);
notas.add(18);
System.out.println(curso + ": " + notas);
