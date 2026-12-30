// why: List.of crea una lista inmutable: add lanza una excepción. Usa new ArrayList<>(List.of(...)).

List<String> cola = new ArrayList<>();
List<String> colores = List.of("rojo", "azul");  @@
cola.add("Ana");
colores.add("verde");  @@
System.out.println(cola + " " + colores);
