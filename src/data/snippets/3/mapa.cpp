// why: Leer con [] crea la clave si no existe. Para consultar se usa edades.count("Luis").

map<string, int> edades;
edades["Ana"] = 20;
if (edades["Luis"] == 0) {  @@
  cout << "Luis no está" << endl;
}
cout << edades.size() << endl; // esperado: 1
