// why: Solo puede haber una referencia mutable a la vez, y a todavía se usa después.

fn main() {
    let mut puntos = 10;
    let a = &mut puntos;
    let b = &mut puntos;  @@
    *a += 1;
    *b += 1;
    println!("{}", puntos);
}
