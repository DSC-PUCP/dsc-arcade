// why: No se pueden sumar dos textos literales. Uno debe ser string: string("Hola, ") + "Ana".

string curso = "Redes";
string titulo = "Curso: " + curso;
string saludo = "Hola, " + "Ana";  @@
cout << saludo << " - " << titulo << endl;
