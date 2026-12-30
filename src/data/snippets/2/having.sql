-- why: WHERE no puede usar COUNT. Para filtrar grupos va HAVING COUNT(*) > 5 después del GROUP BY.

-- ciudades con más de 5 alumnos
SELECT ciudad, COUNT(*)
FROM alumnos
WHERE COUNT(*) > 5  @@
GROUP BY ciudad;
