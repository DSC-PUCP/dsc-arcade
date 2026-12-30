// why: El punto y coma hace que no se devuelva nada. Para retornar va sin él: a + b

fn sumar(a: i32, b: i32) -> i32 {
    a + b;  @@
}

fn main() {
    println!("{}", sumar(2, 3));
}
