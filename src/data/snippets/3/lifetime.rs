// why: Rust no sabe cuánto vive la referencia que devuelve. Falta el lifetime 'a en la firma.

fn mayor(a: &str, b: &str) -> &str {  @@
    if a.len() > b.len() { a } else { b }
}

fn main() {
    println!("{}", mayor("sol", "luna"));
}
