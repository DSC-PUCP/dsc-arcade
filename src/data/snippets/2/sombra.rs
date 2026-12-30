// why: let crea otra variable en cada vuelta. Para cambiar la de afuera va sin let: total += n.

fn main() {
    let mut total = 0;
    for n in [10, 20, 30] {
        let total = total + n;  @@
        println!("Voy en {}", total);
    }
    total += 1;
    println!("{}", total); // esperado: 61
}
