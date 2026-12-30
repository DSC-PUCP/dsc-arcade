# why: La lista por defecto se crea una sola vez y se comparte entre llamadas. Usa lista=None.

def agregar(item, lista=[]):  @@
    lista.append(item)
    return lista

print(agregar("a"))  # ['a']
print(agregar("b"))  # esperado ['b'] 🤔
