// why: Las variables son inmutables por defecto. Para poder sumarle falta mut: let mut puntos.

fn main() {
    let puntos = 0;  @@
    puntos += 10;  @@
    println!("Puntos: {}", puntos);
}
