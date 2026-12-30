// why: "Ana" es un &str, no un String. Hay que convertirlo: "Ana".to_string().

fn main() {
    let edad: u32 = 20;
    let nombre: String = "Ana";  @@
    println!("{} tiene {} años", nombre, edad);
}
