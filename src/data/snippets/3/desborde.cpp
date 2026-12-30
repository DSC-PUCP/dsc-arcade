// why: Se multiplica como int y se desborda antes de guardarse. Usa 100000LL * n.

int n = 100000;
long long total = 100000 * n;  @@
cout << "Total: " << total << endl;
// esperado: 10000000000
