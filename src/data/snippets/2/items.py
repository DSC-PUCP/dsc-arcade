# why: Recorrer un dict da solo las claves. Para clave y valor se usa usuarios.items().

usuarios = {"ana": 20, "luis": 22}
usuarios["rosa"] = 19
for nombre, edad in usuarios:  @@
    print(nombre, edad)
