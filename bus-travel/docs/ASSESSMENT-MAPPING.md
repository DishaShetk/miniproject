# Assessment rubric mapping — Bus Travel Booking Management System

| Rubric area | Project implementation | Evidence to show in demo |
|---|---|---|
| Frontend development (HTML5, CSS3, Bootstrap 5, JavaScript) | `src/main/resources/static/index.html`, `css/style.css`, `js/app.js` | Responsive dashboard, booking form, table, quick search and report filters |
| Frontend viva | Semantic HTML form controls, Bootstrap layout, Fetch API, JSON payloads, URL query encoding and safe 204 handling | Explain `fetch()`, JSON, DOM updates, `URLSearchParams`/encoded query values and validation |
| Backend development (Spring Boot REST API + JPA) | Controller → Service → Repository → Entity; DTO separates API input/output from entity | Explain annotations, CRUD endpoints, repository derived queries and JPA persistence |
| Backend viva | Layered architecture, derived query methods, HTTP status codes and transaction boundaries | Explain `@RestController`, `@Service`, `JpaRepository`, `@Entity`, `@Transactional`, 201/200/204/400/404 |
| Client and server validation | HTML constraints and JavaScript checks; Jakarta Bean Validation and service business rules | Show required fields, same-route rejection, date rule, seat range and duplicate seat rejection |
| GitHub and documentation | README, `.gitignore`, GitHub Actions Maven workflow, Postman collection and assessment docs | Push to your own GitHub repository; show successful Actions build after Maven verification |
| Database and reports | H2 persistent database for immediate local run; MySQL profile for relational database lab demo; route/date/passenger queries | Show saved `BusBookings` rows in H2 console or MySQL Workbench and each report result |

**Important:** A clean build badge or screenshot must come from an actual successful `mvn clean verify` run. Capture real screenshots from your own running application and database; the project deliberately does not contain fabricated execution evidence.
