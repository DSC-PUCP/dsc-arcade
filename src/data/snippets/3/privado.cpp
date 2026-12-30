// why: En una class todo es privado por defecto. Falta public: (o usar struct).

class Punto {  @@
  int x = 3;
  int y = 4;
};

int main() {
  Punto p;
  cout << p.x << ", " << p.y << endl;  @@
}
