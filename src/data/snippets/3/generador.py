// why: Un generador se consume una sola vez: max ya no encuentra nada. Usa una lista con [ ].

notas = [12, 18, 15]
dobles = (n * 2 for n in notas)  @@
print("Suma:", sum(dobles))
print("Máximo:", max(dobles))  # ValueError 🤔  @@
