// why: Sin coma no es una tupla sino un texto, y se recorre letra por letra. Debe ser ("rojo",).

colores = ("rojo")  @@
for color in colores:
    print("Color:", color)
# esperado: Color: rojo
