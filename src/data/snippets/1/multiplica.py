// why: "2" es texto: * lo repite y da 222. Debe ser cantidad = 2, o int(cantidad) * 3.

cantidad = "2"  @@
total = cantidad * 3  @@
print("Total:", total)  # esperado: 6
