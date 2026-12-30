// why: "A" con comillas dobles es un &str. Un char va con comillas simples: 'A'.

fn main() {
    let aula: &str = "A301";
    let pabellon: char = "A";  @@
    println!("Pabellón {}, aula {}", pabellon, aula);
}
