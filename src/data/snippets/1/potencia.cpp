// why: En C++ ^ no es potencia (es XOR y da 7). Usa lado * lado o pow(lado, 2).

int lado = 5;
int area = lado ^ 2;  @@
cout << "Área: " << area << endl;
// esperado: 25
