// why: saldo es private: solo se puede usar dentro de la clase. Hay que llamar a verSaldo().

class Cuenta {
  private saldo: number = 100;  @@
  verSaldo(): number {
    return this.saldo;
  }
}
const cuenta = new Cuenta();
console.log(cuenta.verSaldo());
console.log(cuenta.saldo);  @@
