// why: saludar se usa antes de declararse. Hay que ponerla arriba de main o declarar su prototipo.

int main() {
  string nombre = "Ana";
  saludar(nombre);  @@
  return 0;
}

void saludar(string nombre) {
  cout << "Hola, " << nombre << endl;
}
