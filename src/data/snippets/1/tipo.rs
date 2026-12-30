// why: "20" es texto, no un i32. Va sin comillas.

fn main() {
    let nombre: &str = "Ana";
    let edad: i32 = "20";  @@
    println!("{} tiene {} años", nombre, edad);
}
