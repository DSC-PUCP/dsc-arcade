// why: Una tupla no usa corchetes. Se accede con punto.0.

fn main() {
    let notas = [14, 17];
    let punto = (3, 8);
    println!("{}", notas[0]);
    println!("{}", punto[0]);  @@
}
