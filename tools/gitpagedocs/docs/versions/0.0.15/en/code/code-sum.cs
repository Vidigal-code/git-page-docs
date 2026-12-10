using System;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine()!);
        int total = 0;
        for (int i = 1; i <= n; i++)
        {
            total += i;
        }
        Console.WriteLine(total);
    }
}
