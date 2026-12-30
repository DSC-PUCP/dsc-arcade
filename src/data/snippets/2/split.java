// why: split recibe una expresión regular y el punto es "cualquier carácter". Usa split("\\.").

String ip = "192.168.1.10";
String[] partes = ip.split(".");  @@
System.out.println(partes.length + " partes");
// esperado: 4 partes
