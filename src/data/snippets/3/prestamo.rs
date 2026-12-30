// why: nums está prestado mientras se recorre: no se puede modificar dentro del bucle.

fn main() {
    let mut nums = vec![1, 2, 3];
    for n in &nums {
        if *n == 2 {
            nums.push(4);  @@
        }
    }
    println!("{:?}", nums);
}
