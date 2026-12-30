// why: Las dos ramas del if deben dar el mismo tipo: una da texto y la otra un número.

fn main() {
    let llueve = true;
    let llevar = if llueve { "paraguas" } else { 0 };  @@
    println!("Lleva: {}", llevar);
}
