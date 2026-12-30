// why: Rust no mezcla i32 con f64. Hay que convertir: cantidad as f64 * precio.

fn main() {
    let cantidad: i32 = 3;
    let precio: f64 = 2.5;
    let total = cantidad * precio;  @@
    println!("Total: {}", total);
}
