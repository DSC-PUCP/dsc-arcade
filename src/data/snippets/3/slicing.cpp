// why: Al copiarlo a un Animal se pierde la parte de Perro. Usa referencia: Animal& a = p.

struct Animal {
  virtual string voz() { return "..."; }
};
struct Perro : Animal {
  string voz() override { return "¡Guau!"; }
};
int main() {
  Perro p;
  Animal a = p;  @@
  cout << a.voz() << endl; // esperado: ¡Guau!
}
