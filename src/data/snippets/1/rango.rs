// why: 1..5 no incluye el 5. Para incluirlo se usa 1..=5.

fn main() {
    // contar del 1 al 5
    for i in 1..5 {  @@
        println!("{}", i);
    }
    println!("¡Fin!");
}
