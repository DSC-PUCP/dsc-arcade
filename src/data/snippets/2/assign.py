# why: Para comparar se usa ==. Un solo = es asignación (error de sintaxis).

import random
dado = random.randint(1, 6)
if dado = 6:  @@
    print("¡Seis! Repites turno")
