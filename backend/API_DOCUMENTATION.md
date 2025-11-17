# Documentación de la API - Backend (Endpoints y ejemplos curl)

Base URL por defecto: `http://localhost:3010/api`

Variables y Postman: La colección Postman incluida (`backend/postman_collection.json`) usa una variable llamada `baseUrl`. También incluí un archivo de entorno para Postman en `backend/postman_environment.json` con el valor por defecto `http://localhost:3010/api`.

Nota: El puerto y la URL base están parametrizados con variables de entorno. Si cambias `PORT` en el backend o `REACT_APP_API_BASE` en frontend, ajusta las URLs en los ejemplos o actualiza la variable `baseUrl` en Postman.

---

## Resumen de endpoints relevantes

- GET /api/candidates
- GET /api/candidates/:id
- POST /api/candidates (multipart/form-data)  — crear candidato + subir CV
- PUT /api/candidates/:id (multipart/form-data) — actualizar candidato
- DELETE /api/candidates/:id — soft delete
- POST /api/candidates/:id/restore — reactivar candidato borrado

- GET /api/aux/statuses
- GET /api/aux/sources?q=
- GET /api/aux/companies?q=
- POST /api/aux/companies (o POST /api/aux/:type) — create-if-not-exists
- GET /api/aux/positions?q=
- GET /api/aux/schools?q=
- GET /api/aux/degrees?q=
- GET /api/aux/skills?q=
- GET /api/aux/states?q=

---

## 1) Listado de candidatos

Descripción: listado paginado (omite candidatos con `deleted=true`).

Parámetros query:
- `page` (number) - página (por defecto 1)
- `pageSize` (number) - tamaño de página (por defecto 10)
- `q` (string) - texto para buscar por nombre/apellidos/email
- `status` (string) - filtrar por `status.name`

Ejemplo curl (Linux/macOS):

Usando la URL fija:

```bash
curl "http://localhost:3010/api/candidates?page=1&pageSize=10"
```

Usando una variable de entorno en shell (más fácil para cambiar la base URL):

```bash
export BASE_URL="http://localhost:3010/api"
curl "$BASE_URL/candidates?page=1&pageSize=10"
```

Respuesta (ejemplo):

```json
{
  "total": 42,
  "items": [
    { "id": 1, "name": "Ana", "surname": "García", "email": "ana@example.com", "status": { "id": 1, "name": "Búsqueda Activa" } }
  ]
}
```

---

## 2) Obtener candidato por id

GET /api/candidates/:id

```bash
curl "http://localhost:3010/api/candidates/1"
```

Respuesta incluye subentidades: `workExperiences`, `knowledges`, `skills`, `achievements`, `status`, `source`, `state`.

---

## 3) Crear candidato (multipart + subida de CV)

POST /api/candidates

Contenido esperado: `multipart/form-data` con campos principales y arrays de subformularios enviados como JSON strings. El campo `cv` es el fichero.

Campos obligatorios (ejemplo mínimo):
- `name` (string)
- `surname` (string)
- `email` (string)
- `statusId` (number) — id existente en `statuses`
- `cv` (file) — pdf o docx

Campos opcionales y arrays (enviar como JSON string):
- `workExperiences` — JSON array con objetos { company, position, startDate, endDate }
- `knowledges` — JSON array con { school, degree, startDate, endDate }
- `skills` — JSON array con { skill, level }
- `achievements` — JSON array con { company, date, achievement }

Ejemplo curl (Linux/macOS):

```bash
curl -X POST "http://localhost:3010/api/candidates" \
  -F "name=Juan" \
  -F "surname=Pérez" \
  -F "email=juan.perez@example.com" \
  -F "statusId=1" \
  -F "cv=@/path/to/cv.pdf" \
  -F "workExperiences=[{\"company\":\"Acme\",\"position\":\"Dev\",\"startDate\":\"2019-01-01\",\"endDate\":\"2021-01-01\"},{\"company\":\"Globex\",\"position\":\"Senior Dev\",\"startDate\":\"2021-02-01\"}]" \
  -F "knowledges=[{\"school\":\"Universidad X\",\"degree\":\"Grado en Informática\",\"startDate\":\"2014-09-01\",\"endDate\":\"2018-06-30\"}]" \
  -F "skills=[{\"skill\":\"JavaScript\",\"level\":4},{\"skill\":\"TypeScript\",\"level\":4}]" \
  -F "achievements=[{\"company\":\"Acme\",\"date\":\"2020-12-15\",\"achievement\":\"Empleado del año\"}]"
```

Ejemplo PowerShell (Windows) — nota el uso de comillas simples para evitar que PowerShell interpole las comillas internas:

```powershell
curl -X POST "http://localhost:3010/api/candidates" `
  -F "name=Juan" `
  -F "surname=Pérez" `
  -F "email=juan.perez@example.com" `
  -F "statusId=1" `
  -F "cv=@C:\path\to\cv.pdf" `
  -F "workExperiences='[{""company"":""Acme"",""position"":""Dev"",""startDate"":""2019-01-01"",""endDate"":""2021-01-01""},{""company"":""Globex"",""position"":""Senior Dev"",""startDate"":""2021-02-01""}]'`n  -F "knowledges='[{""school"":""Universidad X"",""degree"":""Grado en Informática"",""startDate"":""2014-09-01"",""endDate"":""2018-06-30""}]'`n  -F "skills='[{""skill"":""JavaScript"",""level"":4},{""skill"":""TypeScript"",""level"":4}]'`n  -F "achievements='[{""company"":""Acme"",""date"":""2020-12-15"",""achievement"":""Empleado del año""}]'"
```

Alternativa (preferida cuando no se sube fichero): enviar JSON certificado con `application/json` a `POST /api/candidates/json`.

Ejemplo curl (JSON, sin archivo):

```bash
curl -X POST "http://localhost:3010/api/candidates/json" \
  -H "Content-Type: application/json" \
  -d '{
    "name":"Juan",
    "surname":"Pérez",
    "email":"juan.perez@example.com",
    "statusId":1,
    "workExperiences":[{"company":"Acme","position":"Dev","startDate":"2019-01-01","endDate":"2021-01-01"},{"company":"Globex","position":"Senior Dev","startDate":"2021-02-01"}],
    "knowledges":[{"school":"Universidad X","degree":"Grado en Informática","startDate":"2014-09-01","endDate":"2018-06-30"}],
    "skills":[{"skill":"JavaScript","level":4},{"skill":"TypeScript","level":4}],
    "achievements":[{"company":"Acme","date":"2020-12-15","achievement":"Empleado del año"}]
  }'
```

Nota sobre archivos: si necesitas subir un CV (fichero) y evitar problemas de quoting, considera primero crear el candidato vía JSON (`/json`) y luego subir el CV con un endpoint específico de upload que acepte `candidateId` + file, o enviar multipart cuando uses shells compatibles (Bash/WSL/curl nativo). Esto evita problemas con el parseo de arrays en PowerShell.

Respuesta exitosa: `201 Created` con el objeto creado.

Errores posibles:
- `400 Bad Request`: validación (Zod) — estructura inválida.
- `409 Conflict`: email ya existe.
- `409` con body `{ code: 'DELETED_EXISTS', existingId }` — existe pero está borrado (soft-deleted). En este caso se recomienda reactivar.

---

## 4) Actualizar candidato

PUT /api/candidates/:id (multipart/form-data similar a creación)

Ejemplo:

```bash
curl -X PUT "http://localhost:3010/api/candidates/1" \
  -F "name=Juan Edited" \
  -F "email=juan.perez@example.com" \
  -F "cv=@/path/to/new_cv.pdf"
```

Respuesta: objeto candidato actualizado.

---

## 5) Borrado lógico (soft delete) y reactivación

Soft delete:

```bash
curl -X DELETE "http://localhost:3010/api/candidates/1"
# respuesta: 204 No Content
```

Reactivar (restore):

Opción A — endpoint explícito:

```bash
curl -X POST "http://localhost:3010/api/candidates/1/restore"
```

Opción B — DELETE con query:

```bash
curl -X DELETE "http://localhost:3010/api/candidates/1?action=restore"
```

---

## 6) Endpoints auxiliares (autocompletar / listar / crear)

### Obtener estados (no se permiten crear desde front)

```bash
curl "http://localhost:3010/api/aux/statuses"
```

### Buscar `sources` (autocompletar con posibilidad de crear)

```bash
curl "http://localhost:3010/api/aux/sources?q=link"
```

Crear `source` (si no existe) — POST:

```bash
curl -X POST "http://localhost:3010/api/aux/sources" \
  -H "Content-Type: application/json" \
  -d '{"name":"LinkedIn"}'
```

### Buscar / crear `companies`, `positions`, `schools`, `degrees`, `skills`

Búsqueda:

```bash
curl "http://localhost:3010/api/aux/companies?q=Acme"
```

Crear:

```bash
curl -X POST "http://localhost:3010/api/aux/companies" -H "Content-Type: application/json" -d '{"name":"Acme"}'
```

También existe un endpoint genérico `POST /api/aux/:type` que acepta types permitidos (`companies`, `positions`, `schools`, `degrees`, `skills`, `sources`).

### Buscar estados/ciudades (states)

```bash
curl "http://localhost:3010/api/aux/states?q=Madrid"
```

---

## 7) Ejemplo del flujo de reactivación cuando `email` ya existe y está borrado

Si intentas crear un candidato con un email que existe pero cuyo registro tiene `deleted=true`, la API devuelve 409 con payload similar a:

```json
{ "code": "DELETED_EXISTS", "existingId": 123, "message": "Candidate exists but deleted" }
```

Flujo recomendado:
1. Mostrar mensaje al usuario: "El candidato existe pero está borrado. ¿Desea reactivar?"
2. Si el usuario confirma, llamar a:

```bash
curl -X POST "http://localhost:3010/api/candidates/123/restore"
```

---

## 8) Notas importantes

- Validaciones: el backend utiliza `zod` para validar la estructura de los datos; en caso de error de validación devuelve `400` con detalles.
- Archivos: `cv` (pdf/docx) se guarda en el servidor (ruta relativa incluida en `cvFilePath` del candidato). La ruta pública se sirve bajo `/uploads`.
- Autocompletar: los campos `Company`, `Position`, `School`, `Degree`, `Skill`, `Source` usan la lógica "create-if-not-exists" (backend realiza create/find al crear candidato). `State` y `Status` NO se crean desde front; sus tablas son internas.
- Configuración: si cambias el puerto del backend (env `PORT`) modifica las URLs en los ejemplos.

---

Si quieres, puedo generar también una colección Postman / Insomnia con estos endpoints y ejemplos; ¿te interesa?