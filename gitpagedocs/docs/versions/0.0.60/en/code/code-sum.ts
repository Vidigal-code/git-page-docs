import { readFileSync } from "node:fs";

const n: number = Number(readFileSync(0, "utf8").trim());
let total = 0;
for (let i = 1; i <= n; i++) {
  total += i;
}
console.log(total);
