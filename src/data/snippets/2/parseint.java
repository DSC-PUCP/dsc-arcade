// why: nextLine() devuelve String. Hay que convertirlo: Integer.parseInt(sc.nextLine()).

Scanner sc = new Scanner(System.in);
System.out.print("Edad: ");
int edad = sc.nextLine();  @@
System.out.println("Tienes " + edad);
