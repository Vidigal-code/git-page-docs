use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).expect("a number");
    let n: u32 = line.trim().parse().expect("a number");
    let mut total = 0;
    for i in 1..=n {
        total += i;
    }
    println!("{total}");
}
