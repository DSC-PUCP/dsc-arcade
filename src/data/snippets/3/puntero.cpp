// why: El puntero no apunta a nada: escribir en nullptr hace que el programa se caiga.

int vidas = 3;
int* actual = &vidas;
int* extra = nullptr;  @@
*actual = 5;
*extra = 1;  @@
cout << vidas << endl;
