// why: En Rust un número no sirve como condición. Debe ser if vidas > 0.

fn main() {
    let vidas = 3;
    if vidas {  @@
        println!("Sigues jugando");
    }
}
