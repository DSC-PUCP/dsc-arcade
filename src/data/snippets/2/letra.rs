// why: Un String no se puede leer por índice. Usa nombre.chars().next().

fn main() {
    let nombre = String::from("Rosa");
    let letras = nombre.len();
    let inicial = nombre[0];  @@
    println!("{} ({} letras)", inicial, letras);
}
