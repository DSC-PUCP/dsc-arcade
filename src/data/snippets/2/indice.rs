// why: Los índices deben ser usize, no i32.

fn main() {
    let frutas = ["mango", "palta", "uva"];
    let i: i32 = 1;  @@
    println!("{}", frutas[i]);  @@
}
