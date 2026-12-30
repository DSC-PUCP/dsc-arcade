// why: Devuelve una referencia a una variable local, que ya no existe al salir. Debe devolver string.

string& saludo() {  @@
  static int veces = 0;
  veces++;
  string texto = "Hola " + to_string(veces);
  return texto;  @@
}
int main() {
  cout << saludo() << endl;
}
