-- why: La subconsulta puede dar varios alumnos, y = espera uno solo. Debe ser IN.

-- alumnos con al menos un 18 o más
SELECT nombre
FROM alumnos
WHERE id = (  @@
  SELECT alumno_id FROM notas WHERE nota >= 18
);
