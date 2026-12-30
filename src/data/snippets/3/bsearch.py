# why: Con lo < hi nunca revisa el caso de un solo elemento. Debe ser lo <= hi.

def buscar(arr, x):
    lo, hi = 0, len(arr) - 1
    while lo < hi:  @@
        mid = (lo + hi) // 2
        if arr[mid] == x:
            return mid
        elif arr[mid] < x:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1
