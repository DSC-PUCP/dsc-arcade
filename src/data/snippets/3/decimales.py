// why: 0.1 + 0.2 da 0.30000000000000004. Usa math.isclose(total, 0.3).

total = 0.1 + 0.2
if total == 0.3:  @@
    print("Pago exacto")
else:
    print("Pago incorrecto")  # 🤔
