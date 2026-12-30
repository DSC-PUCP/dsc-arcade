-- why: Con = el % es un carácter cualquiera. Para usarlo como comodín va LIKE 'Ana%'.

-- nombres que empiezan con "Ana"
SELECT nombre
FROM alumnos
WHERE nombre = 'Ana%'  @@
ORDER BY nombre;
