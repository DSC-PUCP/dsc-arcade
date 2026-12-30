// why: En Java, == compara referencias. Para Strings se usa clave.equals("dsc2026").

Scanner sc = new Scanner(System.in);
String clave = sc.nextLine();
if (clave == "dsc2026") {  @@
  System.out.println("Acceso concedido");
}
