# SWAT+

Én samlet platform for SWAT, studenterhjælpen på Erhvervsakademi København (EK): hvem er på vagt, hvad kan de hjælpe med, og hvordan får man fat i dem.

![NestJS](https://img.shields.io/badge/NestJS-12-E0234E?logo=nestjs&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![Expo](https://img.shields.io/badge/Expo-58-000020?logo=expo&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-18-4169E1?logo=postgresql&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)

> **Prototype under udvikling.** Backend og database er længst. Web og mobil er endnu skabeloner. Se [Status](#status).

**Web:** [swat-plus-psi.vercel.app](https://swat-plus-psi.vercel.app). **Mobil:** udgivet til Expo og åbnes i Expo Go, se [Web og mobil](#web-og-mobil).

## Indhold

- [Om projektet](#om-projektet)
- [Brugere og roller](#brugere-og-roller)
- [Krav](#krav)
- [Status](#status)
- [Arkitektur og teknologier](#arkitektur-og-teknologier)
- [Datamodel](#datamodel)
- [Kom i gang](#kom-i-gang)
- [API](#api)
- [Test og kodekvalitet](#test-og-kodekvalitet)
- [Projektstruktur](#projektstruktur)
- [Designvalg](#designvalg)
- [AI-assisteret udvikling](#ai-assisteret-udvikling)
- [Bidragsydere](#bidragsydere)
- [Licens](#licens)

## Om projektet

SWAT er studenterhjælpen på EK. Studentertutorer hjælper studerende på 1. og 2. semester med kodning, design og værktøjer som Git, Figma og VS Code i vagter på campus. Undervisere kan også booke tutorer til deres undervisning.

Ordningen fungerer for dem, der allerede kender den (typisk efter et semester), men informationen er spredt. Tutorer bytter vagter i en privat Messenger-gruppe, og undervisere booker dem samme sted.

SWAT+ skal samle det hele ét sted.

## Brugere og roller

| Rolle | I koden | Skal kunne |
|---|---|---|
| Studerende | `student` | Se hvem der er på vagt og deres kompetencer, og stille sig i den digitale kø |
| Tutor | `tutor` | Se vagtplan og kø, registrere fravær og bytte vagter |
| Koordinator | `coordinator` | Det samme som en tutor, plus oprette, redigere og godkende vagtplaner |
| Underviser | `lector` | Booke tutorer til undervisning og følge ændringer i vagtplanen |
| Administrator | `admin` | Administrere brugere og roller |

## Krav

- Køen skal være tilgængelig i EK's åbningstid, kl. 09.00-16.00.
- Ændringer i vagtplanen skal nå de berørte inden for ca. 5 minutter.
- Koordinatorrollen skal kunne overdrages uden tab af data eller ændringshistorik.
- Personoplysninger om studerende og ansatte skal behandles efter GDPR.
- Studerende må kun se de oplysninger, de skal bruge for at finde hjælp.

## Status

| Område | Status | Bemærkning |
|---|---|---|
| Login med JWT | Bygget | Access token, der udløber efter 15 minutter. Ingen refresh tokens |
| Brugere og roller | Bygget | Kun admin. Koordinatorrollen flyttes ved at ændre brugerens `role` |
| Hvem er på vagt | Delvist | Viser bekræftede vagter lige nu, men endnu ikke hvilke tutorer |
| Vagtplan (opret, redigér, godkend) | Delvist | Tabeller og adgangsregel findes, endpoints mangler |
| Digital kø | Delvist | Tabellen findes, endpoints mangler |
| Booking og kompetencer | Delvist | Tabeller og testdata findes, endpoints mangler |
| Fravær og vagtbytte | Mangler | |
| Besked om ændringer inden for 5 minutter | Mangler | |
| Ændringshistorik | Mangler | |
| Webfrontend | Mangler | Next.js er sat op med designtokens og en tom køside |
| Mobilapp | Mangler | Expos startskabelon |

### GDPR indtil videre

**På plads:** adgangskoder gemmes som hash og sendes aldrig ud af API'et, brugeradministration er forbeholdt admin, API'et afviser ukendte felter, og i Docker-opsætningen logger backend ind med en databasebruger med begrænsede rettigheder.

**Mangler:** en slettet bruger markeres kun som slettet (*soft delete*), så oplysningerne bliver liggende i databasen. Anonymisering eller permanent sletning skal bygges.

## Arkitektur og teknologier

```mermaid
flowchart LR
    mobile["Mobilapp<br/>React Native + Expo"] -. planlagt .-> api
    web["Webfrontend<br/>Next.js"] -. planlagt .-> api
    api["REST API<br/>NestJS"] --> db[("PostgreSQL 18")]
```

| Del | Teknologi | Hvorfor |
|---|---|---|
| Backend | NestJS 12, TypeORM, class-validator | Krav i faget. Moduler og dependency injection holder hvert område adskilt |
| Database | PostgreSQL 18 | Data hænger tæt sammen (brugere, vagter, bookinger, kø), og databasen kan selv håndhæve reglerne |
| Web | Next.js 16, React 19, Tailwind CSS 4 | Krav i faget |
| Mobil | React Native 0.88, Expo 58 | Krav i faget. Samme kodebase til iOS og Android |
| Drift | Docker Compose | Database, migrationer og backend startes med én kommando |
| Hosting af web | Vercel | Udruller automatisk fra GitHub |

## Datamodel

```mermaid
erDiagram
    users ||--o{ swat_tutor_competences : "har"
    competences ||--o{ swat_tutor_competences : "indgår i"
    users ||--o{ swat_tutor_shift : "er sat på"
    shifts ||--o{ swat_tutor_shift : "bemandes af"
    users ||--o{ bookings : "booker (underviser)"
    shifts ||--o{ bookings : "rummer"
    bookings ||--o{ users_booking : "har tutorer"
    users ||--o{ users_booking : "deltager"
    users ||--o{ queues : "stiller sig i kø"
    users |o--o{ queues : "hjælper (tutor)"
```

Skemaet oprettes af migrationerne i [`backend/src/database/migrations`](backend/src/database/migrations).

## Kom i gang

### Forudsætninger

- [Git](https://git-scm.com/)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- [Node.js 24](https://nodejs.org/)

### 1. Hent projektet

```bash
git clone https://github.com/katelijacobsen/swat-plus.git
cd swat-plus
```

### 2. Lav konfiguration og hemmeligheder

```bash
cp .env.example .env
```

Kommandoen herunder opretter tre tilfældige hemmeligheder i `secrets/`. Mappen er i `.gitignore` og må aldrig committes. Findes filerne allerede, stopper den uden at overskrive dem.

```bash
node -e "const fs=require('fs'),c=require('crypto');fs.mkdirSync('secrets',{recursive:true});for(const n of ['postgres_password','app_db_password','jwt_secret'])fs.writeFileSync('secrets/'+n+'.txt',c.randomBytes(32).toString('base64url'),{flag:'wx'})"
```

### 3. Start database og backend

```bash
docker compose up --build -d
```

Compose starter PostgreSQL, kører migrationerne og starter derefter backend på `http://localhost:3000`. Tjek at den svarer:

```bash
curl http://localhost:3000/health
```

### 4. Indlæs testdata

```bash
docker compose run --rm --entrypoint node migrate dist/database/seed.js
```

Testbrugerne har alle samme adgangskode, som står i `TEST_PASSWORD` i [`seed.ts`](backend/src/database/seed.ts). Brug aldrig seed mod produktion.

| Rolle | E-mail |
|---|---|
| Admin | `mhol@example.com` |
| Koordinator | `sofie.lund@stud.example.com` |
| Tutor | `mathias.nielsen@stud.example.com` |
| Underviser | `heth@example.com` |
| Studerende | `victor.andersen@stud.example.com` |

### 5. Stop igen

```bash
docker compose down
```

Data bevares. `docker compose down -v` sletter også databasen. Scriptet i `database/init`, der opretter backendens databasebruger, køres kun, når databasen oprettes første gang.

### Udvikling uden Docker til backend

Databasen kører stadig i Docker (på port 5433). Opret `backend/.env`:

```ini
DB_HOST=127.0.0.1
DB_PORT=5433
DB_NAME=swat_plus
DB_USER=swat_app
DB_PASSWORD_FILE=../secrets/app_db_password.txt
JWT_SECRET_FILE=../secrets/jwt_secret.txt
```

Stop backend-containeren, så port 3000 er ledig, og start udviklingsserveren:

```bash
docker compose stop backend
cd backend
npm install
npm run start:dev
```

`OBSERVE_APP_KEY` og `OBSERVE_APP_SECRET` er valgfri og bruges til overvågning med [NestJS Observe](https://observe.nestjs.com). Backend kan også forbinde til [Neon](https://neon.com) i stedet: `DATABASE_URL` bruges af appen og `DATABASE_URL_UNPOOLED` af migrationerne.

### Web og mobil

Web (porten sættes til 3001, fordi backend bruger 3000):

```bash
cd web
npm install
npm run dev -- -p 3001
```

Web er udrullet på Vercel med `web/` som rodmappe: et push til `main` opdaterer [swat-plus-psi.vercel.app](https://swat-plus-psi.vercel.app), og andre branches får en forhåndsvisning.

Mobil er udgivet til Expo-projektet Swat+ og kan åbnes i [Expo Go](https://expo.dev/go), uden at en computer kører. Indsæt linket i telefonens browser:

```text
exp://u.expo.dev/ebbd4a5f-1638-4225-ac6f-0d8ad41ccfdb?channel-name=production&runtime-version=exposdk%3A58.0.0
```

Expo Go skal være logget ind. På iPhone kan appen formentlig kun åbnes med en konto, der ejer projektet eller er medlem af den organisation, der ejer det.

Mobilappen udgives ikke automatisk ved push. En ny version udgives sådan, logget ind på den Expo-konto, der ejer projektet:

```bash
cd mobile
npx eas-cli@latest update --branch production --environment production --message "Beskriv ændringen"
```

Lokal udvikling af mobilappen:

```bash
cd mobile
npm ci
npx expo login
npm start
```

Log ind med samme konto i Expo CLI og Expo Go. Scan derefter QR-koden i terminalen med kameraet (iPhone) eller med Expo Go (Android). Telefonen skal være på samme netværk som computeren, og Expo Go skal understøtte Expo SDK 58.

## API

Alle endpoints kræver `Authorization: Bearer <accessToken>`, medmindre de er offentlige.

| Metode | Sti | Adgang | Beskrivelse |
|---|---|---|---|
| `GET` | `/health` | Offentlig | Tjekker forbindelsen til databasen |
| `POST` | `/auth/token` | Offentlig | Log ind med `email` og `password` |
| `GET` | `/shifts/on-duty?from=&to=` | Alle indloggede | Bekræftede vagter lige nu. `from` og `to` er påkrævede, men filtrerer endnu ikke |
| `GET` | `/users?limit=&after=` | Admin | Liste med cursor-paginering (`limit` højst 100) |
| `GET` | `/users/:id` | Admin | Én bruger |
| `POST` | `/users` | Admin | Opret bruger (adgangskode på mindst 12 tegn) |
| `PATCH` | `/users/:id` | Admin | Opdatér bruger, herunder rolle |
| `DELETE` | `/users/:id` | Admin | Soft delete |

Eksempel til WebStorms HTTP-klient (en `.http`-fil):

```http
POST http://localhost:3000/auth/token
Content-Type: application/json

{ "email": "mhol@example.com", "password": "<TEST_PASSWORD>" }

### Indsæt accessToken fra svaret ovenfor
GET http://localhost:3000/users?limit=10
Authorization: Bearer <accessToken>
```

## Test og kodekvalitet

Køres i `backend/` efter `npm install`:

```bash
npm test
```

```bash
npm run lint
```

Testdækningen er endnu minimal: én unit test fra NestJS-skabelonen og tre, der tjekker valideringen af en ny vagt.

## Projektstruktur

```text
swat-plus/
├── backend/          NestJS API
│   └── src/
│       ├── auth/     Login og JWT
│       ├── users/    Brugere og roller
│       ├── shifts/   Vagter
│       ├── health/   Health check
│       ├── database/ Forbindelse, migrationer og seed
│       └── dto/      Validering af input
├── web/              Next.js-frontend
├── mobile/           Expo-app
├── database/init/    Opretter backendens databasebruger
├── compose.yaml      PostgreSQL, migrationer og backend
├── Dockerfile        Multi-stage build af backend
└── neon.ts           Opsætning af Neon-branches
```

## Designvalg

- **Migrationer frem for `synchronize`:** ændringer i skemaet er versionerede og kan rulles tilbage.
- **Mindste nødvendige rettigheder:** migrationer kører som databasens ejer, mens appen bruger rollen `swat_app`, der ikke kan ændre tabeller.
- **Hemmeligheder som filer:** adgangskoder og JWT-nøgle læses fra Docker secrets og ligger ikke i miljøvariabler.
- **Validering ved indgangen:** DTO'er og en global `ValidationPipe` afviser ugyldige og ukendte felter.
- **Adskilt entity og model:** API'et returnerer kun de felter, der er valgt ud.
- **Rollen som enum på brugeren:** koordinatorrollen kan flyttes, uden at brugere eller vagter skal oprettes på ny.

## AI-assisteret udvikling

Repoet indeholder instruktioner til AI-assistenter (`AGENTS.md`), skills til NestJS og Neon samt en MCP-opsætning til Figma i [`.ai/mcp`](.ai/mcp).

## Bidragsydere

- [@katelijacobsen](https://github.com/katelijacobsen): backend og database
- [@ElMaez](https://github.com/ElMaez): web og frontend

Opgaverne styres på [kanban-boardet](https://github.com/users/katelijacobsen/projects/5) med MoSCoW-labels.

README'en er bygget op med inspiration fra freeCodeCamps guide [How to Write a Good README File](https://www.freecodecamp.org/news/how-to-write-a-good-readme-file/).

## Licens

Der er ikke valgt en licens for projektet endnu. [`mobile/LICENSE`](mobile/LICENSE) stammer fra Expos startskabelon.
