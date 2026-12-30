// why: Una List no usa corchetes. Se lee con nombres.get(0).

List<String> nombres = new ArrayList<>();
nombres.add("Ana");
nombres.add("Luis");
String primero = nombres[0];  @@
System.out.println(primero);
