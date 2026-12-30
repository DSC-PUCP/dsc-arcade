// why: Un unique_ptr tiene un solo dueño: no se copia. Hay que moverlo con std::move(a).

unique_ptr<int> a = make_unique<int>(42);
cout << *a << endl;
unique_ptr<int> b = a;  @@
cout << *b << endl;
