// why: remove(30) borra la posición 30, no el valor 30. Usa remove(Integer.valueOf(30)).

List<Integer> nums = new ArrayList<>(List.of(10, 20, 30));
nums.add(40);
nums.remove(30);  @@
System.out.println(nums); // esperado: [10, 20, 40]
