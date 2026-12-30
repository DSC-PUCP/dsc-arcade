// why: "Luis" no existe: get devuelve null y no se puede convertir a int. Usa getOrDefault.

Map<String, Integer> edades = new HashMap<>();
edades.put("Ana", 20);
int ana = edades.get("Ana");
int luis = edades.get("Luis");  @@
System.out.println(ana + luis);
