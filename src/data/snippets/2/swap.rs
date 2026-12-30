// why: a ya fue sobrescrita: los dos quedan iguales. Usa std::mem::swap o (a, b) = (b, a).

fn main() {
    let mut a = 1;
    let mut b = 2;
    println!("{} {}", a, b);
    a = b;  @@
    b = a;  @@
    println!("{} {}", a, b); // esperado: 2 1
}
