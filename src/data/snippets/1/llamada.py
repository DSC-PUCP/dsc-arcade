// why: Sin paréntesis no se llama a la función: imprime la función misma. Debe ser dado().

import random

def dado():
    return random.randint(1, 6)

print("Te salió un", dado)  @@
