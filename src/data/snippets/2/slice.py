// why: El final del corte no se incluye: [0:2] da 2 elementos. Debe ser [0:3].

ranking = ["Ana", "Luis", "Rosa", "Pedro"]
podio = ranking[0:2]  @@
print("Podio:", podio)
# esperado: ['Ana', 'Luis', 'Rosa']
