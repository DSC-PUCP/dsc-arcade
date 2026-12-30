// why: El String se mueve a copia y original ya no sirve. Hay que usar original.clone().

fn main() {
    let original = String::from("tesis");
    let copia = original;  @@
    println!("Original: {}", original);  @@
    println!("Copia: {}", copia);
}
