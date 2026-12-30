// why: Para agregar elementos el vector debe ser mutable: let mut notas.

fn main() {
    let notas = Vec::new();  @@
    notas.push(15);  @@
    notas.push(18);  @@
    println!("{:?}", notas);
}
