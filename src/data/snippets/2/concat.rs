// why: Para unir Strings el segundo va como referencia: nombre + &apellido.

fn main() {
    let nombre = String::from("Ana ");
    let apellido = String::from("Torres");
    let completo = nombre + apellido;  @@
    println!("{}", completo);
}
