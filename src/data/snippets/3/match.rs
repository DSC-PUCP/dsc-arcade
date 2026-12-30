// why: match debe cubrir todos los casos: falta Color::Azul (o un caso _).

enum Color { Rojo, Verde, Azul }

fn main() {
    let c = Color::Azul;
    let nombre = match c {  @@
        Color::Rojo => "rojo",
        Color::Verde => "verde",
    };
    println!("{}", nombre);
}
