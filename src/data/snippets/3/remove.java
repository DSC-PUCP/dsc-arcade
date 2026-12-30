// why: No se puede modificar la lista mientras se recorre con for-each. Usa removeIf.

List<Integer> notas = new ArrayList<>(List.of(8, 15, 9, 18));
for (Integer nota : notas) {
  if (nota < 11) {
    notas.remove(nota);  @@
  }
}
System.out.println(notas);
