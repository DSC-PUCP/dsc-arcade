// why: parse() devuelve un Result, porque puede fallar. Falta .unwrap() o un match.

fn main() {
    let texto = "20";
    let letras: usize = texto.len();
    let edad: i32 = texto.parse();  @@
    println!("{} ({} letras)", edad, letras);
}
