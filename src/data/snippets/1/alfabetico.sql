-- why: Ordena por edad. Para el orden alfabético va ORDER BY nombre.

-- alumnos en orden alfabético
SELECT nombre, edad
FROM alumnos
WHERE ciudad = 'Lima'
ORDER BY edad;  @@
