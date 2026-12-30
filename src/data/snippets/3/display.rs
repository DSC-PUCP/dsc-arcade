// why: Un Vec no se imprime con {}. Se usa el formato de depuración: {:?}.

fn main() {
    let nombre = "Ana";
    let notas = vec![15, 18];
    println!("Alumna: {}", nombre);
    println!("Notas: {}", notas);  @@
}
