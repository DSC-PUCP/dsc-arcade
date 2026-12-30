-- why: Falta el WHERE: así se le cambia la ciudad a TODOS los alumnos.

-- Ana (id 7) se mudó a Cusco
SELECT ciudad FROM alumnos WHERE id = 7;
UPDATE alumnos SET ciudad = 'Cusco';  @@
SELECT ciudad FROM alumnos WHERE id = 7;
