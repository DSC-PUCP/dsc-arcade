// why: Al asignarla, Python la trata como local y aún no tiene valor. Falta global contador.

contador = 0

def sumar():
    contador += 1  @@

sumar()
print(contador)  # esperado: 1
