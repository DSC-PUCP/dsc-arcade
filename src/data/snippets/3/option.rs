// why: max() devuelve un Option porque la lista podría estar vacía. Falta .unwrap() o un match.

fn main() {
    let notas = vec![12, 18, 15];
    let total: i32 = notas.iter().sum();
    let mejor: i32 = notas.iter().max();  @@
    println!("Total {}, mejor {}", total, mejor);
}
