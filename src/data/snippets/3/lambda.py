// why: Todas las lambdas ven el último i. Para fijar cada valor: lambda i=i: i.

funciones = []
for i in range(3):
    funciones.append(lambda: i)  @@

print([f() for f in funciones])  # esperado: [0, 1, 2]
