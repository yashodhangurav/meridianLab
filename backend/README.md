# Meridian Lab — Spring Boot Backend

Java 21 + Spring Boot 3.4.3 + Spring Web + Spring Data JPA + MySQL 8.4 REST backend located separately under `backend/`.

## Prerequisites

1. **Java 21** (`JAVA_HOME` pointing to JDK 21)
2. **Maven** (`mvn`)
3. **MySQL 8.4** running locally (`meridian_lab` database is auto-created if missing)

## Environment Configuration

`src/main/resources/application.properties` reads credentials from environment variables and uses `spring.jpa.hibernate.ddl-auto=${JPA_DDL_AUTO:update}` so Hibernate generates/updates tables cleanly without dropping existing data:

```bash
export DB_URL="jdbc:mysql://localhost:3306/meridian_lab?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
export DB_USERNAME="<your-mysql-user>"
export DB_PASSWORD="<your-mysql-password>"
```

## Domain Model & REST Endpoints (`http://localhost:8080/api`)

Complete CRUD (`POST`, `GET`, `PUT`, `DELETE`) with validation, `BigDecimal`/`LocalDate`/`LocalDateTime` types, foreign-key constraints, and `409 Conflict` delete protection for referenced records:

- **Patients** (`/api/patients`) -> `patients`
- **Doctors** (`/api/doctors`) -> `doctors`
- **Lab Tests** (`/api/lab-tests`, `/api/tests`) -> `lab_tests`
- **Appointments** (`/api/appointments`) -> `appointments` (`patient_id`, `doctor_id`)
- **Samples** (`/api/samples`) -> `samples` (`patient_id`, `test_id`)
- **Lab Reports** (`/api/reports`, `/api/lab-reports`) -> `lab_reports` (`patient_id`, `doctor_id`, plus `PATCH /{id}/verify` and `GET /{id}/results`)
- **Report Results** (`/api/report-results`) -> `report_results` (`report_id`)
- **Dashboard & Settings** (`/api/dashboard/summary`, `/api/settings`, `/api/health`)

## Verify & Run

```bash
export JAVA_HOME="/opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home"
cd backend
mvn test
mvn spring-boot:run
```

Once running against MySQL, test all live CRUD endpoints and FK delete guards:

```bash
bash backend/scripts/verify-crud-endpoints.sh
```
