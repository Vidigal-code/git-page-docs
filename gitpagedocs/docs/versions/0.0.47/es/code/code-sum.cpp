#include <iostream>

int main() {
    int n;
    std::cin >> n;
    int total = 0;
    for (int i = 1; i <= n; i++) {
        total += i;
    }
    std::cout << total << std::endl;
    return 0;
}
