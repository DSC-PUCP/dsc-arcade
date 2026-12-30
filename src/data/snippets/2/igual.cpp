// why: Un solo = asigna 0, que es falso: nunca entra. Para comparar se usa ==.

int vidas = 0;
if (vidas = 0) {  @@
  cout << "Game over" << endl;
} else {
  cout << "Sigue jugando" << endl;
}
