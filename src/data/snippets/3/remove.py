// why: Borrar mientras se recorre se salta elementos. Usa [n for n in nums if n % 2 != 0].

nums = [2, 4, 5, 6, 8]
for n in nums:
    if n % 2 == 0:
        nums.remove(n)  @@
print(nums)  # esperado: [5]
