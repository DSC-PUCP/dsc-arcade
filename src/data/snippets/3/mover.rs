// why: El for se lleva el vector y ya no se puede usar después. Debe ser for n in &notas.

fn main() {
    let notas = vec![12, 18, 15];
    let mut suma = 0;
    for n in notas {  @@
        suma += n;
    }
    println!("{} en {} notas", suma, notas.len());  @@
}
