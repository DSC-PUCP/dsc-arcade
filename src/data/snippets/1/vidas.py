// why: vidas sube en vez de bajar: nunca llega a 0. Debe ser vidas -= 1.

vidas = 3
while vidas > 0:
    print("Te quedan", vidas)
    vidas += 1  @@
print("Game over")
