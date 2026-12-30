// why: SumarAsync devuelve un Task<int>, no un int. Falta await.

async Task<int> SumarAsync(int a, int b)
{
    await Task.Delay(100);
    return a + b;
}
int total = SumarAsync(2, 3);  @@
Console.WriteLine(total);
