// why: Sin virtual se llama a la versión de Animal. Debe ser virtual void hablar().

struct Animal {
  void hablar() { cout << "..." << endl; }  @@
};
struct Perro : Animal {
  void hablar() { cout << "¡Guau!" << endl; }
};
void presentar(Animal& a) { a.hablar(); }
int main() {
  Perro firulais;
  presentar(firulais); // esperado: ¡Guau!
}
