# Bus Travel Booking Management System

A complete mini-project built to match the Alva's Institute full-stack assessment specification: HTML5 + Bootstrap 5 + Vanilla JavaScript frontend, a four-layer Spring Boot REST API, DTO validation, Spring Data JPA persistence, CRUD operations and three report endpoints.

## Quick start (no MySQL setup required)

**Requirements:** JDK 17 or newer and Maven 3.6.3+ (or Eclipse with Maven/m2e support). Internet is required on first build so Maven can download dependencies and the browser can load Bootstrap from its CDN.

1. Extract `bus travel.zip`.
2. In Eclipse choose **File → Import → Maven → Existing Maven Projects**.
3. Select the extracted `bus-travel` folder (the folder containing `pom.xml`) and click **Finish**.
4. Wait until Maven dependencies finish downloading.
5. Open `src/main/java/com/example/bustravel/BusTravelApplication.java` and choose **Run As → Java Application**.
6. Open **http://localhost:8080/**.

The default profile uses a persistent embedded H2 database stored in the project's `runtime-data/` folder. It is configured so the application can start without installing MySQL. H2 console: **http://localhost:8080/h2-console**; JDBC URL `jdbc:h2:file:./runtime-data/bustravel`, username `sa`, blank password.

### Run from terminal

```bash
mvn clean verify
mvn spring-boot:run
```

### Use MySQL for the database demonstration

1. Start MySQL and create the database:
   ```sql
   CREATE DATABASE bus_travel_db;
   ```
2. Set `DB_USERNAME` and `DB_PASSWORD` environment variables to your MySQL credentials (or edit the defaults in `application-mysql.properties`).
3. Start the app with the `mysql` profile:
   ```bash
   mvn spring-boot:run -Dspring-boot.run.profiles=mysql
   ```
   In Eclipse: **Run Configurations → Arguments → Program arguments** and enter `--spring.profiles.active=mysql`.

Hibernate creates/updates the `BusBookings` table from the entity mapping. `src/main/resources/schema.sql` is also provided as the reference MySQL schema. Never commit real database passwords to GitHub.

## Application URLs

- Frontend: http://localhost:8080/
- REST API: http://localhost:8080/api/v1/bus-bookings
- H2 console (default profile): http://localhost:8080/h2-console

## Architecture (four layers)

1. **Presentation:** `controller/BusBookingController.java` exposes REST endpoints; `static/index.html`, `static/css/style.css`, and `static/js/app.js` provide the Bootstrap UI and Fetch API integration.
2. **Business logic:** `service/BusBookingService` and `BusBookingServiceImpl` apply business rules and map DTOs.
3. **Persistence:** `repository/BusRepository` extends `JpaRepository` and defines report/duplicate-seat queries.
4. **Database:** `entity/BusBooking` maps the `BusBookings` relational table.

## Data fields and business rules

`BusBookings`: `BookingID` (auto-generated primary key), `PassengerName` (VARCHAR 100), `BusNumber` (VARCHAR 20), `Source` (VARCHAR 50), `Destination` (VARCHAR 50), `TravelDate` (DATE), `SeatNumber` (INT), and `TicketFare` (DECIMAL 10,2).

- Passenger, bus, source, destination, date, seat and fare are mandatory.
- Source and destination cannot be the same (case-insensitive).
- Seat number must be between 1 and 50 inclusive.
- Travel date must be today or a future date.
- A seat cannot be allocated twice for the same bus and travel date.
- Ticket fare must be greater than zero and supports two decimal places.
- Both browser-side and server-side validation are implemented.

## REST API specification

Base URL: `/api/v1/bus-bookings`

| Operation | Method | Endpoint | Success status |
|---|---|---|---|
| Add ticket | POST | `/api/v1/bus-bookings` | 201 Created |
| Display all | GET | `/api/v1/bus-bookings` | 200 OK |
| Get by ID | GET | `/api/v1/bus-bookings/{id}` | 200 OK |
| Update | PUT | `/api/v1/bus-bookings/{id}` | 200 OK |
| Cancel | DELETE | `/api/v1/bus-bookings/{id}` | 204 No Content |
| Route report | GET | `/api/v1/bus-bookings/reports/route?source=Mysuru&dest=Bengaluru` | 200 OK |
| Travel-date report | GET | `/api/v1/bus-bookings/reports/date?travelDate=2026-12-15` | 200 OK |
| Passenger report | GET | `/api/v1/bus-bookings/reports/passenger?passengerName=Ananya%20Shetty` | 200 OK |

### Example POST/PUT JSON

```json
{
  "passengerName": "Ananya Shetty",
  "busNumber": "KA-19-1234",
  "source": "Mysuru",
  "destination": "Bengaluru",
  "travelDate": "2026-12-15",
  "seatNumber": 12,
  "ticketFare": 450.00
}
```

### Example curl commands

```bash
curl http://localhost:8080/api/v1/bus-bookings
curl -X POST http://localhost:8080/api/v1/bus-bookings -H "Content-Type: application/json" -d '{"passengerName":"Ananya Shetty","busNumber":"KA-19-1234","source":"Mysuru","destination":"Bengaluru","travelDate":"2026-12-15","seatNumber":12,"ticketFare":450.00}'
curl "http://localhost:8080/api/v1/bus-bookings/reports/route?source=Mysuru&dest=Bengaluru"
```

## Tests and quality checks

Run `mvn clean verify`. The automated Spring Boot/MockMvc tests cover application startup, create/read, update, delete (including 204 No Content), report endpoints, invalid source/destination and duplicate seat rejection. A GitHub Actions workflow in `.github/workflows/maven.yml` runs the Maven verification on pushes and pull requests.

Use `docs/TESTING-CHECKLIST.md` to capture genuine live screenshots of the UI, CRUD, reports, validation and MySQL database output for your submission. The Postman collection is in `postman/Bus-Travel-Booking.postman_collection.json`.

## GitHub submission

The project includes `.gitignore`, a GitHub Actions build workflow, Postman collection and this README. Create your own GitHub repository, then run:

```bash
git init
git add .
git commit -m "Complete bus travel booking management system"
git branch -M main
git remote add origin YOUR_GITHUB_REPOSITORY_URL
git push -u origin main
```

Replace the remote URL with your own repository URL. The ZIP does not include a pre-created GitHub repository or fabricated commit history.
