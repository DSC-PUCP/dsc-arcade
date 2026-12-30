// why: Un &str siempre tiene valor. Para que pueda faltar debe ser Option<&str>.

fn main() {
    let nombre: &str = "Ana";
    let apodo: &str = None;  @@
    println!("{} {}", nombre, apodo);
}
