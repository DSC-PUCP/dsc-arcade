// why: La lista es de la clase y todos la comparten. Debe crearse en __init__: self.items = [].

class Carrito:
    items = []  @@

    def agregar(self, item):
        self.items.append(item)

ana, luis = Carrito(), Carrito()
ana.agregar("pan")
print(luis.items)  # esperado: []
