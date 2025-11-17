# VS Code con Copilot y Modelo en modo Auto

Utilizando esta base de repositorio y el *stack* tecnológico definido (Frontend: **React/TypeScript**, Backend: **Express/Prisma/PostgreSQL**), se requiere implementar la funcionalidad central del ATS: la gestión integral de candidatos. Se necesite que se genere el código tanto backend como frontend así como el modelo de datos que de soporte a todas las transacciones.

La implementación debe seguir la metodología de "soft delete" y garantizar la integridad referencial para los datos maestros mediante las tablas auxiliares que se definan. En líneas generales, los campos de autocompletar deben soportar la creación automática de nuevos valores si estos no existen en la base de datos (lógica **"Create if not exists"**). Se detallarán aquellos campos que no llevarán esa lógica “Create if not exists”.

## **Historia de Usuario: Gestión Integral de Candidatos**

**ID:** HU-CAND-001

**Como** responsable de RR.HH. (Reclutador), **Quiero** poder **gestionar el ciclo de vida completo de los candidatos** (Alta, Baja, Modificación y Listado), **incluyendo su experiencia laboral detallada y la carga de su currículum vítae (CV)**, para mantener un registro completo, actualizado y centralizado de su perfil profesional y documental, facilitando el seguimiento de los procesos de selección.

### **Esquema de Datos Clave (Prisma / PostgreSQL)**

Entidad **Candidate**. Entidad principal con toda la información del candidato. Campos: 

* id (PK),   
* name (obligatorio),   
* surname (obligatorio)  
* email (obligatorio y único),   
* phone (opcional),   
* status\_id (FK) (obligatorio),   
* state\_id (FK) (opcional),   
* source\_id (FK) (opcional),   
* cv\_file\_path (obligatorio),   
* deleted (campo interno que obedece a la lógica soft deleted)

Entidad **Candidate\_WorkExperience**. Entidad relacional n-m para guardar la experiencia profesional del candidato. Campos: 

* id (PK),   
* candidate\_id (FK),   
* company\_id (FK) (obligatorio),   
* position\_id (FK) (obligatorio),   
* start\_date (obligatorio),   
* end\_date (obligatorio. Se usará criterio de fecha 2100-01-01 para indicar que el candidato sigue trabajando actualmente)

Entidad **Candidate\_Knowledge**. Entidad relacional n-m para guardar la enseñanza del candidato. Campos: 

* id (PK),   
* candidate\_id (FK),   
* school\_id (FK) (obligatorio),   
* degree\_id (FK) (obligatorio)  
*  start\_date (obligatorio),   
* end\_date (obligatorio. Se usará criterio de fecha 2100-01-01 para indicar que el candidato sigue estudiando actualmente)

Entidad **Candidate\_Skills**. Entidad relacional n-m para guardar las skills del candidato. Campos: 

* id (PK),   
* candidate\_id (FK),   
* skill\_id (FK) (obligatorio),   
* level (obligatorio) indicando el valor de 1 a 5\.

Entidad **Candidate\_Achievements**. Entidad relacional 1-n con todos los logros realizados por el candidato. Campos:

* id (PK),   
* candidate\_id (FK),   
* company\_id (FK).  
* date (Obligatorio). Fecha en la que se consiguió en logro.  
* achievement (Obligatorio). Campo descripción del logro conseguido.

Entidad **State**. Entidad auxiliar para almacenar las ciudades. Proporcionará funcionalidad de autocompletar. Esta tabla será interna de sistemas y no se creará nuevo registro si no existe. Campos: 

* id (PK)  
* name  
* country\_id (FK).

Entidad **Country**. Entidad auxiliar para almacenar los países. Esta tabla será interna de sistemas y no se creará nuevo registro si no existe. Campos: 

* id (PK)  
* name  
* code (o country code)

Entidad **Source**. Entidad auxiliar para almacenar dónde se encontró al candidato (LinkedIn, InfoJobs, etc..). Proporcionará funcionalidad de autocompletar con posibilidad de crear nuevos registros. Campos: 

* id (PK)  
* name

Entidad **Status**. Entidad auxiliar para almacenar el estado del candidato (En búsqueda activa, trabajando, etc..). No se podrán crear estados nuevos por lo que su funcionalidad aunque sea de autocompletar será la única que no lleve posibilidad de crear si no existe. Campos:

* id (PK)  
* name

Entidad **Company**. Entidad auxiliar para almacenar todas las compañías en las que ha trabajado todos los candidatos, proporcionará funcionalidad de autocompletar con posibilidad de crear nuevos registros. Campos: 

* id (PK)  
* name

Entidad **Position**. Entidad auxiliar para almacenar todos los posibles cargos de todos los candidatos. Proporcionará funcionalidad autocompletar con posibilidad de crear nuevos registros. Campos: 

* id (PK)  
* name

Entidad **School**. Entidad auxiliar para almacenar todas las escuelas, colegios, universidades donde los candidatos han cursado sus estudios. Proporcionará funcionalidad de autocompletar con posibilidad de crear nuevos registros. Campos: 

* id (PK)  
* name

Entidad **Degree**. Entidad auxiliar para almacenar el nombre del curso, máster o carrera, que el candidato ha realizado. Proporcionará funcionalidad de autocompletar con posibilidad de crear nuevos registros. Campos: 

* id (PK)  
* name

Entidad **Skill**. Entidad auxiliar para almacenar la habilidad del candidato, pueden ser tanto Hard como Soft, Lenguajes de programación, Liderazgo de Equipo, etc.. Proporcionará funcionalidad de autocompletar con posibilidad de crear nuevos registros. Campos: 

* id (PK)  
* name

### **Criterios de Aceptación**

1. Se puede **añadir un nuevo candidato** con datos personales, contacto, estado, etc. Ese formulario deberá rellenar las entidades:  
   1. **Candidate** con sus campos opcionales y obligatorios.  
   2. **Candidate\_WorkExperience.** El reclutador puede no introducir experiencia laboral en cuyo caso aparecerá un mensaje “Sin Experiencia”.  
   3. **Candidate\_Knowledge.** El reclutador puede no introducir datos de enseñanza en cuyo caso aparecerá un mensaje “Sin Enseñanza”.  
   4. **Candidate\_Skills.** El reclutador puede no introducir datos de habilidades en cuyo caso aparecerá un mensaje “Sin Habilidades”.  
   5. **Candidate\_Achievements.** El reclutador puede no introducir datos de logrosen cuyo caso aparecerá un mensaje “Sin Logros”.  
2. Se pueden **registrar múltiples Candidate\_WorkExperience, Candidate\_Knowledge, Candidate\_Skills, Candidate\_Achievements** para un candidato. En cada sección del formulario donde se introduzca  deberán existir botones equivalentes de crear, borrar o editar.  
3. Los campos *Ciudad (state\_id), Fuente (source\_id), Company (company\_id), Puesto (position\_id), Escuela (school\_id), Grado/PostGrado (degree\_id), Skill (skill\_id)* usan **autocompletar** con persistencia en sus tablas maestras siguiendo la lógica **"Create if not exists"**  
4. Se puede **consultar el listado** de candidatos con filtros básicos y paginación.  
5. La **modificación** y el **borrado lógico** (soft delete) de un candidato están implementados correctamente. Los datos mínimos a mostrar en el listado serían: Nombre, Apellidos, E-mail.  
6. **Accesibilidad de la función**: Desde la página principal del dashboard del reclutador, en el listado de usuarios, debe haber botones claros para añadir, borrar o modificar un candidato..  
7. **Formulario de ingreso de datos**: Al seleccionar la opción de añadir candidato, se debe presentar un formulario que incluya los campos necesarios para capturar la información del candidato como nombre, apellido, correo electrónico, teléfono, dirección, educación y experiencia laboral.  
8. El reclutador debe poder seleccionar un candidato para **modificar sus datos**. Al seleccionar la opción de modificar, se debe presentar el mismo formulario con los datos rellenos del candidato.  
9. El reclutador debe poder seleccionar un candidato para ser **eliminado**. Al seleccionar la opción de eliminar, debe aparecer una ventana emergente de aceptación con la típica validación “Escribe eliminar si desea eliminar al candidato” mostrando información del candidato como nombre y apellidos.  
10. **Validación** de datos: El formulario debe validar los datos ingresados para asegurar que son completos y correctos. Por ejemplo, el correo electrónico debe tener un formato válido y los campos obligatorios no deben estar vacíos.  
11. **Carga de documentos**: El reclutador debe tener la opción de cargar el CV del candidato en formato PDF o DOCX.  
12. **Confirmación**: Una vez completado el formulario y enviada la información, debe aparecer un mensaje de confirmación indicando que el candidato ha sido añadido exitosamente al sistema o modificado dependiendo de si la acción ha sido añadir o modificar.  
13. **Errores y manejo de excepciones**: En caso de error (por ejemplo, fallo en la conexión con el servidor), el sistema debe mostrar un mensaje adecuado al usuario para informarle del problema.  
14. **Accesibilidad y compatibilidad**: La funcionalidad debe ser accesible y compatible con diferentes dispositivos y navegadores web. También, debe ser responsive  
15. **Unicidad de candidatos**: Existirán campos que determinen la unicidad del candidato, como el e-mail; por lo que el sistema debe enviar mensaje de error en caso que el candidato ya exista en BBDD. En caso de candidato borrado, se preguntará por la opción de reactivar al candidato que se borró previamente.  
16. **Internacionalización**. Toda la plataforma debe permitir distintos idiomas, por lo que debe utilizar una base de diccionario para cambiar el texto de cada posible campo o descripción que exista.  
17. **Ayuda**. En cada campo y sección del formulario, debe existir el típico tooltip con la explicación del campo o sección en cuestión.  
18. Seguir los principios SOLID tanto en backend como frontend

### **Ticket 1 BBDD  (PostgreSQL/Prisma Migrations)**

**Descripción:**

Definir y aplicar los cambios necesarios al *schema* de Prisma y generar la *migration* correspondiente para soportar la gestión completa de candidatos.

**Tareas a Realizar:**

* **Modificar `schema.prisma`.** Con todas las tablas definidas con anterioridad.  
  * **Crear script migration** para poder recrear la ejecución de creación de las tablas  
  * **Seeding.** Añadir seed data básica para las nuevas tablas auxiliares:  
    1. **Country**. Limitar el alcance a España  
    2. **State**. Introducir todas las provincias Españolas.  
    3. **Source**. Introducir las más representativas como LinkedIn o InfoJobs  
    4. **Status**: De momento, Búsqueda Activa, Trabajando.  
    5. **Company**, **Position, School, Degree** y **Skill** irán vacías.

### **Ticket 2: Backend (Express/Prisma/TypeScript)**

**Descripción:**

Desarrollar los *endpoints* del API REST para gestionar candidatos, incluyendo la lógica de *soft delete*, el manejo de datos anidados de **Candidate\_WorkExperience, Candidate\_Knowledge, Candidate\_Skills, Candidate\_Achievements** y el procesamiento de la carga de archivos del CV.

**Tareas a Realizar:**

* **Desarrollo de Rutas:**  
  * Rutas para el CRUD de `Candidate` (GET/POST/PUT/DELETE Lógico).  
  * Rutas para el Listado de Tablas Auxiliares: **Source**, **Company**, **Position**, **School**, **Degree**, **Skill**.  
  * Crear *endpoints* para la búsqueda de `Company` y `Position` (usados por el autocompletar).  
* **Lógica de servicios Auxiliares:**  
  * Implementar la lógica **"Create if not exists"** (`upsert` de Prisma) para **Source**, **Company**, **Position**, **School**, **Degree**, **Skill**  
* **Lógica del Servicio (`CandidateService`):**  
  * Carga de datos (Alta/Modificación) en Entidad **Candidate**, **Candidate\_WorkExperience**, **Candidate\_Knowledge**, **Candidate\_Skills**, **Candidate\_Achievements**  
  * Listado de candidatos eliminando los borrados (soft deleted)  
  * Eliminación de Candidato  
* **Manejo de Archivos:**  
  * Integrar un *middleware* de subida (ej: Multer) para manejar `multipart/form-data` en las peticiones POST/PUT de candidatos.  
  * Implementar la lógica para guardar el archivo CV (PDF/DOCX) en la ruta de almacenamiento configurada y persistir la ruta (`cv_file_path`) en la BBDD.  
* **Validación:**  
  * Implementar validación estricta (ej: DTOs o *validators*) para asegurar la unicidad del `email` y la correcta estructura de los datos.

### **Ticket 3 FrontEnd. Implementación de la Interfaz de Gestión de Candidatos (CRUD Alta/Baja/Modificación/Listado)**

**Descripción:**

Crear y/o modificar los componentes de React/TypeScript necesarios para ofrecer la interfaz completa de gestión de candidatos, integrando formulario, la funcionalidad de autocompletar dinámica y la carga de archivos.

**Tareas a Realizar:**

Componente CandidatoList:

* Listado de candidatos con tabla paginada. Debe mostrar Nombre/Apellidos/Email/Estado y permitir filtrado por Estado y búsqueda por nombre, apellidos o e-mail.  
* Ordenación del listado por alguna de las columnas existentes.  
* Botones de creación, modificación y borrado.

Componente CandidatoForm (usado para Alta y Modificación). 

* Incluir validación de campos de la entidad **Candidate**  
* Autocompletar según lo definido en los criterios de aceptación.   
* Upload de fichero permitiendo docx y pdf y máximo tamaño (5Mb).  
* Añadir/Editar/Borrar múltiples entradas de  los sub formularios (sub componentes) **Candidate\_WorkExperience, Candidate\_Knowledge, Candidate\_Skills, Candidate\_Achievements**  
* Implementar la lógica de interacción con el API REST del backend tanto de la entidad principal (Candidate) como de las subentidades de Candidate (**Candidate\_WorkExperience, Candidate\_Knowledge, Candidate\_Skills, Candidate\_Achievements**) así como las entidades de las tablas auxiliares (Company, Position, School, Degree, Skill).


## Notas
Primer entregable con mogollón de errores, ya no sólo dependencias de paquetes que no estaban en el package.json tanto frontend como backend sino fallos de código de variables no definidas.

Tras mucha prueba y error y muchos cambios de versiones en los paquetes, conseguí que levantara el backend pero había un montón de fallos. Parece que gestionar los end points como multi part (sobre todo para el upload del fichero) pero teniendo campos cuyo contenido era JSON, me ha generado mucho debug y mucha prueba y error hasta proporcionar una propuesta de envío de JSON con end point a parte para realizar el upload.

El frontend propuesto no era funcional ni bonito. Tras muchos intentos y muchas alucionaciones, se me ocurrió la feliz idea de enviar el mismo prompt a [Lovable](https://lovable.dev/), que hiciera una propuesta, me descargué los ficheros y le pedí a Copilot que los usara como base y los adaptara a la API definida en backend. La otra opción que quería haber probado es haberle enviado a lovable documentación sobre la API y que hubiera hecho las adaptaciones pero me he quedado sin créditos en lovable.

## TO DO
 - [] Acabar de probar todos los End Points de la API con todos los casos de uso tanto inserción parcial como completa de las sub entidades.
 - [] Validar FrontEnd o desarrollar FrontEnd usando Lovable.
 - [] Validar flujo End2End.
 - [] Desarrollar Test Unitarios tanto FrontEnd como BackEnd.
 - [] Revisar documentación así como JSON PostMan.

