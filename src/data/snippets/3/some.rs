// why: Un Option no recibe el valor directo: debe ser Some(15).

fn main() {
    let ausente: Option<i32> = None;
    let nota: Option<i32> = 15;  @@
    println!("{:?} {:?}", ausente, nota);
}
