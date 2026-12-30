# why: "A" mayúscula no está en "aeiou". Hay que usar letra.lower().

def es_vocal(letra):
    return letra in "aeiou"  @@

print(es_vocal("A"))  # esperado: True
