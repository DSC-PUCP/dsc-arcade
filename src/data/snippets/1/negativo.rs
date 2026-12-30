// why: u32 no admite negativos. Para una temperatura se usa i32.

fn main() {
    let ciudad = "Puno";
    let temperatura: u32 = -4;  @@
    println!("{}: {} grados", ciudad, temperatura);
}
