// why: Con char[], == compara direcciones, no el contenido. Usa strcmp(...) == 0 o string.

char clave[20];
cout << "Clave: ";
cin.getline(clave, 20);
if (clave == "abc") {  @@
  cout << "Acceso concedido" << endl;
}
