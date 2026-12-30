// why: puerto es readonly: TypeScript no deja reasignarlo después de crear el objeto.

interface Config {
  readonly puerto: number;  @@
  debug: boolean;
}
const config: Config = { puerto: 3000, debug: false };
config.debug = true;
config.puerto = 4000;  @@
console.log(config);
