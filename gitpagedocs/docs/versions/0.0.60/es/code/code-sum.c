#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    int total = 0;
    for (int i = 1; i <= n; i++) {
        total += i;
    }
    printf("%d\n", total);
    return 0;
}
