// why: parse puede lanzar ParseException y Java obliga a manejarla con try/catch o throws.

import java.text.*;

class Fechas {
  static Date leer(String texto) {
    DateFormat formato = new SimpleDateFormat("dd/MM/yyyy");
    return formato.parse(texto);  @@
  }
}
