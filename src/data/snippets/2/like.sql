-- why: Sin el comodín % solo encuentra "Mar" exacto. Debe ser LIKE 'Mar%'.

-- nombres que empiezan con "Mar": María, Marco...
SELECT nombre
FROM alumnos
WHERE nombre LIKE 'Mar'  @@
ORDER BY nombre;
