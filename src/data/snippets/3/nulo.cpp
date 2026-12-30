// why: "hola" ocupa 5 chars: falta espacio para el '\0' final. Usa palabra[5] o palabra[].

char saludo[] = "hey";
char palabra[4] = "hola";  @@
cout << saludo << endl;
cout << palabra << endl;
