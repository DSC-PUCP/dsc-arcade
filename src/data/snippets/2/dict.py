// why: "Rosa" no está en el diccionario: lanza KeyError. Usa edades.get("Rosa", 0).

edades = {"Ana": 20, "Luis": 22}
edades["Pedro"] = 19
print(edades["Ana"])
print(edades["Rosa"])  @@
