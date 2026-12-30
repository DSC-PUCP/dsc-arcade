// why: La función pide una referencia mutable: subir(&mut nivel).

fn subir(n: &mut i32) {
    *n += 1;
}

fn main() {
    let mut nivel = 1;
    subir(&nivel);  @@
    println!("Nivel {}", nivel);
}
