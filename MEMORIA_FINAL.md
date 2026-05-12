# MEMORIA FINAL — OviedoTenis

**Autor:** Lucas Blanco Álvarez  
**Módulo:** Acceso a Datos  
**Aplicación:** Gestión de tenis con Spring Boot  
**Tecnologías principales:** Java 17 · Spring Boot · Spring Data JPA · Hibernate · MySQL/MariaDB · Maven · Swagger/OpenAPI · Postman · JUnit · Mockito · React · Vite · TypeScript

> **Nota:** El proyecto utiliza React como interfaz web en lugar de Thymeleaf. La parte visual se resuelve con un frontend React que consume la API REST del backend Spring Boot.

---

## Índice

1. Propuesta del proyecto
2. Análisis de requisitos
3. Diseño del sistema
4. Preparación del entorno
5. Desarrollo del proyecto
6. Arquitectura del backend
7. Base de datos y persistencia
8. Interfaz web
9. API REST y Swagger
10. Pruebas
11. Manual técnico
12. Manual de usuario
13. Problemas encontrados y soluciones
14. Conclusiones
15. Mejoras futuras
16. Declaración honesta de uso de IA / LLMs

---

## 1. Propuesta del proyecto

### Idea del proyecto

OviedoTenis nació de un problema cotidiano bastante sencillo: organizar partidos de tenis entre amigos siempre acaba en un caos de mensajes por WhatsApp, llamadas y grupos de móvil donde nadie sabe bien a qué hora se juega, qué pista está disponible o cuántos sets le quedan al otro para ganar la liguilla. La idea era hacer algo que centralizara todo eso.

La aplicación está pensada para que cualquier jugador pueda entrar, ver qué partidos hay abiertos, apuntarse a uno o crear el suyo propio, consultar en qué liguilla está inscrito y seguir cómo va la clasificación. Por otro lado, existe una vista de administración desde la que se puede gestionar toda la información del sistema: jugadores, pistas, liguillas y resultados.

### Problema que resuelve

En el tenis amateur, especialmente en torneos o liguillas locales, la gestión suele ser manual o a través de hojas de cálculo que se comparten por correo. Eso funciona hasta cierto punto, pero se complica en cuanto hay más de ocho o diez jugadores. OviedoTenis intenta resolver ese problema ofreciendo un sistema centralizado, accesible desde el navegador, donde toda la información está en un solo sitio y se actualiza en tiempo real.

### Alcance

El proyecto incluye la gestión completa de jugadores, pistas, partidos abiertos y liguillas, así como la inscripción de jugadores en estas últimas, la generación automática de los cruces, el registro de resultados y la consulta de clasificaciones. La API queda documentada con Swagger y se han incluido pruebas unitarias básicas sobre los servicios más importantes.

Quedan fuera del alcance del proyecto aspectos como los pagos, la integración con clubes reales para reservar pistas, el despliegue en la nube, la autenticación con proveedores externos como Google o cualquier infraestructura de microservicios o contenedores avanzada.

### Objetivos

El objetivo general es desarrollar una aplicación web funcional y ejecutable en local para gestionar tenis amateur, aplicando correctamente Spring Boot, JPA/Hibernate y MySQL/MariaDB, con una interfaz que consuma la API REST.

De forma más concreta, lo que se ha buscado es diseñar entidades JPA coherentes con el dominio del problema, construir una base de datos relacional bien estructurada, separar la lógica en las capas de controlador, servicio y repositorio, crear endpoints REST claros y probables con Postman, documentar la API con Swagger y añadir pruebas unitarias que cubran los casos más importantes.

---

## 2. Análisis de requisitos

### Requisitos funcionales

La aplicación distingue entre dos tipos de usuario: el jugador y el administrador. El jugador puede registrarse, iniciar sesión, consultar los partidos abiertos existentes, crear un partido propio, apuntarse al de otro jugador, ver las liguillas disponibles e inscribirse en ellas. El administrador, por su parte, tiene acceso total al sistema: puede listar y modificar jugadores, gestionar pistas, crear y eliminar liguillas, generar los cruces de cada liguilla, registrar resultados de partidos y consultar clasificaciones.

### Requisitos no funcionales

El proyecto debe poder ejecutarse en local sin depender de servicios externos. La base de datos tiene que ser MySQL o MariaDB. El código está organizado en capas bien diferenciadas y debe ser lo suficientemente claro como para poder defenderlo sin problema. La API debe ser accesible y testeable desde Swagger y Postman. Los ficheros y la base de datos se codifican en UTF-8 para evitar problemas con caracteres especiales del español. La interfaz es sencilla y funcional, con un diseño responsive básico.

### Usuarios y roles

Hay dos roles bien definidos en el sistema. El **jugador** es el usuario estándar: puede consultar y participar en partidos y liguillas, pero no tiene acceso a la gestión de datos. El **administrador** tiene control completo sobre todos los recursos del sistema y es el responsable de mantener la información actualizada.

### Viabilidad técnica

El proyecto es técnicamente viable porque se apoya en tecnologías que se han trabajado durante el ciclo y no requiere de ningún servicio externo obligatorio. Spring Boot simplifica enormemente la creación del backend, JPA abstrae el acceso a datos y MySQL/MariaDB es una base de datos robusta y accesible para un entorno local.

---

## 3. Diseño del sistema

### Arquitectura general

El sistema sigue una arquitectura de tres capas separadas físicamente: el backend Spring Boot, la base de datos MySQL/MariaDB y el frontend React. Además, las herramientas de prueba como Swagger y Postman se integran directamente con el backend para facilitar el desarrollo y la verificación de los endpoints.

El flujo de una petición típica es el siguiente: el frontend React (o cualquier cliente como Postman) lanza una petición HTTP que llega al **Controller**, que se encarga únicamente de recibir y responder. El Controller delega la lógica en el **Service**, donde se encuentran las reglas de negocio y las validaciones. El Service utiliza el **Repository** para acceder a la base de datos a través de las entidades JPA, y Hibernate se encarga de traducir esas operaciones a SQL.

```text
Interfaz web React / Swagger / Postman
           ↓
       Controller
           ↓
        Service
           ↓
      Repository
           ↓
  Entity (JPA / Hibernate)
           ↓
     MySQL / MariaDB
```

### Diseño de la base de datos

El modelo de datos gira en torno a ocho entidades principales que representan los conceptos del dominio del tenis: `Jugador`, `Pista`, `Temporada`, `Inscripcion`, `Partido`, `Clasificacion`, `PartidoAbierto` y `PartidoAbiertoJugador`.

Las relaciones más relevantes son: un jugador puede tener muchas inscripciones en temporadas distintas; una temporada puede tener muchos partidos y muchas clasificaciones; cada partido tiene un jugador local y un jugador visitante; y los partidos abiertos pueden tener varios jugadores apuntados a través de la tabla de unión `PartidoAbiertoJugador`.

### Diagrama UML

![Diagrama UML de clases — OviedoTenis](diagrama_uml.png)

### Diseño de la interfaz

La interfaz se ha mantenido deliberadamente sencilla para que el proyecto sea defendible y coherente con su alcance. Hay una pantalla de acceso, un panel de jugador con sus secciones de inicio, partidos, ligas y perfil, y un panel de administrador con acceso a liguillas, partidos abiertos, jugadores y pistas.

---

## 4. Preparación del entorno

El backend está desarrollado en Java 17, que es la versión de largo soporte compatible con Spring Boot 3.2. El proyecto puede abrirse con IntelliJ IDEA, Eclipse o Visual Studio Code y no requiere instalar Maven de forma global, ya que incluye el Maven Wrapper.

Para ejecutar el backend basta con:

```bash
cd backend
mvnw.cmd spring-boot:run
```

La base de datos recomendada es MySQL o MariaDB. Antes de arrancar el proyecto hay que crear la base de datos con la codificación correcta:

```sql
CREATE DATABASE oviedotenis
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;
```

La configuración principal del proyecto se encuentra en `backend/src/main/resources/application.properties`, donde se define la URL de conexión, el usuario y contraseña de la base de datos, el puerto del servidor (`8081`), la configuración de JPA/Hibernate y las credenciales por defecto del administrador.

El frontend está construido con React, Vite y TypeScript. Para ponerlo en marcha:

```bash
npm install
npm run dev
```

---

## 5. Desarrollo del proyecto

El backend se creó como un proyecto Spring Boot con las dependencias necesarias para API REST, JPA, MySQL, Swagger y pruebas. La organización de paquetes sigue la estructura estándar del patrón por capas:

```text
com.oviedotenis
  ├── controller
  ├── service
  ├── repository
  ├── model
  └── exception
```

El proceso de desarrollo siguió un orden lógico: primero se definieron las entidades del modelo, después los repositorios que las gestionan, luego los servicios con la lógica de negocio y finalmente los controladores que exponen los endpoints REST. Una vez el backend estaba estable se conectó con el frontend React y se añadieron las pruebas unitarias.

La decisión de no usar DTOs de forma generalizada fue consciente: en un proyecto de alcance académico como este, añadir una capa de DTOs para todas las entidades habría incrementado la cantidad de código sin aportar valor real. Los servicios validan los datos de entrada y los controladores responden directamente con las entidades. Esta decisión es perfectamente defendible porque simplifica el código sin comprometer la funcionalidad.

La integración con Swagger se realizó mediante la dependencia `springdoc-openapi-starter-webmvc-ui`, que genera automáticamente la documentación de la API a partir de las anotaciones de los controladores.

---

## 6. Arquitectura del backend

### Controllers

Los controladores reciben las peticiones HTTP, extraen los datos necesarios y delegan el trabajo en los servicios. No contienen lógica de negocio. Los controladores del proyecto son: `AuthController`, `ClasificacionController`, `HealthController`, `InscripcionController`, `JugadorController`, `PartidoAbiertoController`, `PartidoController`, `PistaController` y `TemporadaController`.

### Services

Los servicios contienen toda la lógica de negocio y las validaciones. Es aquí donde se comprueba, por ejemplo, que un jugador no puede apuntarse a un partido en el que ya está, que un partido no puede enfrentar a un jugador consigo mismo o que una temporada no puede tener más inscripciones de las que permite su cupo máximo. Los servicios del proyecto son: `ClasificacionService`, `InscripcionService`, `JugadorService`, `PartidoAbiertoService`, `PartidoService`, `PistaService` y `TemporadaService`.

### Repositories

Los repositorios extienden `JpaRepository` y se encargan exclusivamente de la comunicación con la base de datos. Spring Data JPA genera automáticamente las implementaciones de los métodos estándar (guardar, buscar, eliminar) y permite definir consultas personalizadas mediante nombres de método o anotaciones `@Query`.

### Model

El paquete `model` contiene las entidades JPA que representan las tablas de la base de datos. Cada clase está anotada con `@Entity` y define la estructura de la tabla correspondiente, sus atributos y las relaciones con otras entidades.

### Exception y resources

El paquete `exception` contiene la gestión sencilla de errores de la API. En `resources` se encuentran `application.properties` con toda la configuración del sistema y `data.sql` con los datos iniciales de pistas y liguillas.

---

## 7. Base de datos y persistencia

La base de datos utilizada es MySQL o MariaDB. Spring Boot se conecta mediante los parámetros `spring.datasource.url`, `spring.datasource.username` y `spring.datasource.password` definidos en `application.properties`.

JPA (Java Persistence API) permite trabajar con objetos Java en lugar de escribir SQL directamente para cada operación. Hibernate actúa como implementación de JPA y se encarga de traducir las operaciones sobre las entidades a sentencias SQL y de crear las tablas a partir de las clases anotadas.

Las tablas principales que genera el sistema son `jugador`, `pista`, `temporada`, `inscripcion`, `partido`, `clasificacion`, `partido_abierto` y `partido_abierto_jugador`. Esta última funciona como tabla de unión para la relación entre partidos abiertos y jugadores apuntados.

El fichero `data.sql` carga datos iniciales realistas: seis pistas reales de Oviedo (Tenis Centro Asturiano, Club Tenis Oviedo, Parque del Oeste, Pista Tenis El Cristo, Pista Tenis San Lázaro y Pista Tenis La Corredoria) y dos liguillas de ejemplo (Liga Primavera Oviedo 2025 y Torneo Otoño Oviedo 2024).

---

## 8. Interfaz web

La interfaz está construida con React, Vite y TypeScript. Se comunica con el backend mediante peticiones HTTP a la API REST y no depende de ninguna plantilla de servidor.

Las pantallas disponibles son la de acceso (login/registro), el panel principal del jugador con secciones para partidos, ligas y perfil, y el panel de administración con acceso completo a todas las entidades del sistema.

Los formularios disponibles incluyen el de registro, el de login, la creación de partidos abiertos, la edición de jugadores, la creación de pistas, la creación de liguillas y el registro de resultados.

El motivo por el que no se usa Thymeleaf ni Bootstrap en este proyecto es que la arquitectura elegida separa completamente el frontend del backend. Esta es una decisión de diseño habitual en proyectos modernos: el backend expone una API REST y cualquier cliente (React, Angular, una app móvil, Postman) puede consumirla. Si el enunciado exigiera Thymeleaf, se podría adaptar cambiando los controladores para que devuelvan vistas con `Model` en lugar de JSON, pero no es la arquitectura actual del repositorio.

---

## 9. API REST y Swagger

### Endpoints principales

**Autenticación:**
- `POST /api/auth/login`

**Jugadores:**
- `GET /api/jugadores` · `GET /api/jugadores/{id}` · `POST /api/jugadores` · `PUT /api/jugadores/{id}` · `DELETE /api/jugadores/{id}`

**Pistas:**
- `GET /api/pistas` · `GET /api/pistas/disponibles` · `POST /api/pistas` · `PUT /api/pistas/{id}` · `PATCH /api/pistas/{id}/disponibilidad` · `DELETE /api/pistas/{id}`

**Liguillas (Temporadas):**
- `GET /api/temporadas` · `GET /api/temporadas/activas` · `POST /api/temporadas` · `PUT /api/temporadas/{id}` · `PATCH /api/temporadas/{id}/finalizar` · `DELETE /api/temporadas/{id}`

**Partidos:**
- `GET /api/partidos/temporada/{idTemporada}` · `POST /api/partidos/temporada/{idTemporada}/generar-cruces` · `POST /api/partidos` · `PATCH /api/partidos/{idPartido}/resultado`

**Partidos abiertos:**
- `GET /api/partidos-abiertos` · `POST /api/partidos-abiertos` · `POST /api/partidos-abiertos/{id}/unirse` · `POST /api/partidos-abiertos/{id}/abandonar` · `PATCH /api/partidos-abiertos/{id}/cancelar` · `DELETE /api/partidos-abiertos/{id}/admin`

### Swagger

Swagger se integra mediante `springdoc-openapi-starter-webmvc-ui` y genera automáticamente la documentación de todos los endpoints. Se accede desde:

```text
http://localhost:8081/swagger-ui/index.html
```

Desde allí se puede ver la descripción de cada endpoint, los parámetros que acepta y los posibles códigos de respuesta, y se pueden lanzar peticiones de prueba directamente desde el navegador.

### Postman

Postman se ha utilizado para probar operaciones más complejas que requieren cabeceras específicas o cuerpos JSON elaborados, y para verificar los códigos de respuesta ante entradas incorrectas.

---

## 10. Pruebas

### Pruebas unitarias

Las pruebas unitarias se encuentran en las clases `JugadorServiceTest` y `PartidoServiceTest`. Se han utilizado JUnit 5 y Mockito para aislar los servicios de sus dependencias y comprobar que la lógica de negocio funciona correctamente.

`JugadorServiceTest` valida los casos de creación de un jugador correcto, el rechazo de un email duplicado y la búsqueda de un jugador tanto si existe como si no. `PartidoServiceTest` comprueba que no se puede crear un partido en el que el jugador local y el visitante sean el mismo, que no se pueden registrar resultados inválidos y que la clasificación se actualiza correctamente tras un resultado.

### Pruebas con Postman

Se han probado manualmente las operaciones CRUD de jugadores, pistas, liguillas y partidos. Esto ha permitido verificar que los endpoints responden correctamente ante datos válidos e inválidos y que los códigos HTTP son los apropiados en cada caso.

### Pruebas manuales

La navegación de la interfaz y la comunicación con el backend se han comprobado manualmente, siguiendo los flujos de uso más habituales: registro de un jugador, creación de un partido abierto, unirse a ese partido, inscripción en una liguilla y consulta de la clasificación.

---

## 11. Manual técnico

### Requisitos previos

Para ejecutar el proyecto se necesita Java 17, MySQL o MariaDB, Node.js y un IDE compatible con proyectos Maven. El Maven Wrapper ya está incluido en el repositorio, así que no es necesario instalar Maven de forma global.

### Configuración de la base de datos

Antes de arrancar el backend hay que crear la base de datos:

```sql
CREATE DATABASE oviedotenis
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;
```

Y configurar las credenciales en `backend/src/main/resources/application.properties`.

### Ejecución del backend

```bash
cd backend
mvnw.cmd spring-boot:run
```

### Ejecución del frontend

```bash
npm install
npm run dev
```

### Accesos

```text
Backend:  http://localhost:8081
Frontend: http://localhost:5173
Swagger:  http://localhost:8081/swagger-ui/index.html
```

### Ejecutar las pruebas

```bash
cd backend
mvnw.cmd test
```

---

## 12. Manual de usuario

### Acceso

Al abrir la aplicación aparece la pantalla de acceso, donde el usuario puede iniciar sesión con sus credenciales o registrarse como nuevo jugador. El administrador accede con las credenciales definidas en `application.properties`.

### Panel del jugador

Una vez dentro, el jugador tiene acceso a cuatro secciones: **Inicio**, con un resumen de su actividad; **Partidos**, donde puede ver los partidos abiertos disponibles, apuntarse a uno o crear el suyo propio; **Ligas**, donde puede consultar las liguillas activas e inscribirse; y **Perfil**, donde puede ver y modificar sus datos personales.

### Panel del administrador

El administrador tiene una vista diferente con acceso a: el **resumen** general del sistema; la gestión de **liguillas**, donde puede crear, editar, generar cruces y finalizar temporadas; la gestión de **partidos abiertos**; el listado y edición de **jugadores**; y la gestión de **pistas**.

### Crear, editar y eliminar registros

Los formularios de creación y edición son accesibles desde cada sección. El administrador puede eliminar cualquier registro del sistema. Los jugadores solo pueden crear partidos abiertos propios y abandonarlos si lo desean.

---

## 13. Problemas encontrados y soluciones

Durante el desarrollo aparecieron varios problemas que mereció la pena documentar.

**Configuración de MySQL.** Al principio hubo errores de conexión por credenciales incorrectas o porque la base de datos no existía. La solución fue documentar bien el fichero `application.properties` y asegurarse de crear la base de datos antes de arrancar el backend.

**Relaciones JPA.** Algunas entidades dependen de otras para poder guardarse. Por ejemplo, un partido necesita que existan jugadores y una temporada válida. La solución fue validar desde los servicios que todos los datos necesarios están presentes antes de intentar persistir la entidad.

**Problemas de UTF-8.** Nombres como "Torneo Otoño" o jugadores con apellidos acentuados se veían mal en algunos entornos. La solución fue usar `utf8mb4` tanto en la base de datos como en los ficheros SQL y asegurarse de que todos los archivos del proyecto están guardados en UTF-8.

**Errores de validación.** Al probar los endpoints con Postman aparecían respuestas poco claras ante datos incorrectos. Se mejoró el control de errores en los servicios para devolver mensajes más descriptivos.

**Rutas de controladores.** Al principio había cierta confusión entre los endpoints de distintos recursos. Se organizaron con rutas agrupadas por recurso (`/api/jugadores`, `/api/pistas`, etc.) para que fueran más predecibles y fáciles de probar.

---

## 14. Conclusiones

El resultado del proyecto es una aplicación web funcional que cumple los objetivos planteados al inicio: gestionar tenis amateur de forma centralizada, con un backend Spring Boot bien organizado en capas, persistencia JPA sobre MySQL/MariaDB y una interfaz React que consume la API REST.

Lo más valioso del proceso ha sido trabajar de forma práctica con el patrón por capas, entender cómo JPA y Hibernate se encargan de la persistencia sin tener que escribir SQL para cada operación, y aprender a diseñar una API REST que sea coherente y predecible. La integración con Swagger ha resultado especialmente útil durante el desarrollo, porque permite probar los endpoints sin necesidad de Postman y sirve también como documentación automática.

Dicho esto, hay cosas que se podrían haber hecho mejor. La cobertura de pruebas unitarias podría ser más amplia, algunos mensajes de error de la interfaz podrían ser más claros y habría sido interesante añadir alguna consulta más elaborada con `@Query` para demostrar un uso más avanzado de Spring Data JPA.

---

## 15. Mejoras futuras

Hay varias líneas por las que se podría ampliar el proyecto en el futuro. En el backend, añadir más pruebas unitarias e integración, mejorar el manejo de errores con un `@ControllerAdvice` global y añadir paginación en los listados más largos. En la parte funcional, implementar un sistema de recuperación de contraseña, añadir notificaciones internas cuando un partido está próximo o cuando alguien se une a uno de tus partidos abiertos, y permitir exportar las clasificaciones de una liguilla en PDF o Excel. A nivel de interfaz, mejorar los filtros del panel de administración y hacer el diseño más responsive para móvil. Si el enunciado lo exigiera, también se podría adaptar la vista a Thymeleaf con Bootstrap sin grandes cambios en la lógica del backend.

---

## 16. Declaración honesta de uso de IA / LLMs

Durante el desarrollo del proyecto se ha utilizado IA generativa como herramienta de apoyo, principalmente para revisar errores de código, simplificar implementaciones que resultaban más verbosas de lo necesario, mejorar la redacción de la documentación, detectar posibles problemas de codificación UTF-8 y preparar la defensa del proyecto.

El uso de estas herramientas ha sido similar al de un buscador avanzado o un compañero con el que contrastar ideas: ha agilizado el trabajo, pero no ha sustituido la comprensión del código, las decisiones de diseño ni el proceso de aprendizaje. Todo lo que está en el proyecto lo entiendo y lo puedo defender, que es lo que importa.
