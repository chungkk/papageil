# DeutschLernen - German Language Learning Platform

Eine moderne Web-Anwendung zum Deutschlernen mit Shadowing- und Diktationsmethoden, inspiriert von Parroto.

## Features

- 🎯 **Zwei Lernmodi**: Shadowing und Diktat
- 📹 **YouTube Integration**: Lernen Sie mit echten Videos
- 👥 **Benutzerverwaltung**: Registrierung, Login und Benutzerprofil
  - 📋 **User Dropdown Menu**: Schnellzugriff auf Profil, Einstellungen und Admin-Bereich
  - 👤 **Profil-Seite**: Persönliche Statistiken und Lernfortschritt
  - ⚙️ **Einstellungen**: Passwort ändern, Benachrichtigungen, Präferenzen
- 👑 **Admin Dashboard**: Erstellen und verwalten Sie Lektionen
  - 🔍 **Erweiterte Suche**: Durchsuchen Sie Lektionen nach ID, Titel, Beschreibung oder Niveau
  - ✅ **Mehrfachauswahl**: Wählen und löschen Sie mehrere Lektionen gleichzeitig
  - 📄 **Pagination**: 10 Lektionen pro Seite mit einfacher Navigation
- 📁 **Dateiverwaltung**: Automatische Bereinigung ungenutzter Dateien
  - ⏰ **Auto-Cleanup**: Dateien älter als 3 Tage werden automatisch erkannt
  - 🗑️ **Manuelle Löschung**: Löschen Sie Dateien einzeln oder nach Typ
  - 📊 **Statistiken**: Übersicht über verwendete und ungenutzte Dateien
- 🎚️ **Geschwindigkeitssteuerung**: Passen Sie die Wiedergabegeschwindigkeit an
- 📊 **Fortschrittsverfolgung**: Verfolgen Sie Ihren Lernfortschritt
- 🎨 **Modernes Design**: Dunkles Theme mit Tailwind CSS
- 📱 **Responsive**: Funktioniert auf allen Geräten
- 🧭 **Sidebar Navigation**: Einfache Navigation im Admin-Bereich

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS
- **Database**: MongoDB mit Mongoose
- **Authentication**: NextAuth.js
- **Video**: react-youtube
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **Language**: TypeScript

## Installation

1. **Repository klonen**
```bash
cd papageil
```

2. **Dependencies installieren**
```bash
npm install
```

3. **Umgebungsvariablen konfigurieren**

Bearbeiten Sie die `.env.local` Datei:

```env
MONGODB_URI=mongodb://localhost:27017/german-learning
NEXTAUTH_SECRET=ihr-geheimer-schlüssel-hier
NEXTAUTH_URL=http://localhost:3000
```

4. **MongoDB starten**

Stellen Sie sicher, dass MongoDB läuft:
```bash
# macOS mit Homebrew
brew services start mongodb-community

# oder Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

5. **Entwicklungsserver starten**
```bash
npm run dev
```

6. **Browser öffnen**

Öffnen Sie [http://localhost:3000](http://localhost:3000)

## Verwendung

### Als normaler Benutzer:

1. **Registrieren**: Erstellen Sie ein Konto
2. **Lektionen durchsuchen**: Wählen Sie eine Lektion aus
3. **Lernmodus wählen**: Entscheiden Sie sich für Diktat oder Shadowing
4. **Lernen**: Folgen Sie den Anweisungen im gewählten Modus

### Als Admin:

1. **Admin-Konto erstellen**:
   - Registrieren Sie sich normal
   - Ändern Sie die Rolle in der Datenbank zu 'admin':

   ```javascript
   // MongoDB Shell
   use german-learning
   db.users.updateOne(
     { email: "ihre@email.com" },
     { $set: { role: "admin" } }
   )
   ```

2. **Admin Dashboard**: Besuchen Sie `/admin`
3. **Lektionen verwalten**:
   - Klicken Sie auf "Neue Lektion" um eine Lektion zu erstellen
   - Verwenden Sie die Suchfunktion zum Filtern
   - Wählen Sie mehrere Lektionen aus für Massenlöschung
   - Nutzen Sie die Pagination für große Lektionssammlungen

4. **Dateien verwalten** (`/admin/files`):
   - Sehen Sie Statistiken über verwendete/ungenutzte Dateien
   - Löschen Sie alte Dateien (älter als 3 Tage) automatisch
   - Bereinigen Sie Dateien nach Typ (Audio, JSON, Image)
   - Löschen Sie einzelne Dateien manuell

5. **Formular ausfüllen** (beim Erstellen einer Lektion):
   - Titel und Beschreibung
   - YouTube URL oder Video-ID
   - Niveau (A1-C2)
   - Kategorie
   - Transkript (Format: `Text | Übersetzung`)

## Projektstruktur

```
papageil/
├── app/
│   ├── api/
│   │   ├── auth/          # Authentication API routes
│   │   ├── lessons/       # Lessons API routes
│   │   └── files/         # File management API routes
│   ├── components/        # React components
│   │   ├── Header.tsx
│   │   ├── Footer.tsx
│   │   ├── LessonCard.tsx
│   │   ├── ModeSelectionModal.tsx
│   │   ├── DictationMode.tsx
│   │   ├── ShadowingMode.tsx
│   │   └── AdminDashboardLayout.tsx  # Admin layout with sidebar
│   ├── lesson/[id]/       # Dynamic lesson pages
│   ├── admin/             # Admin dashboard
│   │   ├── page.tsx       # Lesson management
│   │   └── files/         # File management
│   ├── login/             # Login page
│   ├── register/          # Registration page
│   ├── layout.tsx         # Root layout
│   ├── page.tsx           # Home page
│   ├── globals.css        # Global styles
│   └── providers.tsx      # Auth provider
├── lib/
│   └── mongodb.ts         # Database connection
├── models/
│   ├── User.ts            # User model
│   ├── Lesson.ts          # Lesson model
│   └── File.ts            # File model
├── types/
│   └── next-auth.d.ts     # TypeScript definitions
├── scripts/
│   └── create-admin.js    # Script to create admin user
├── public/                # Static files
├── .env.local             # Environment variables
├── next.config.js         # Next.js config
├── tailwind.config.ts     # Tailwind config
├── tsconfig.json          # TypeScript config
└── package.json           # Dependencies
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Benutzer registrieren
- `POST /api/auth/[...nextauth]` - NextAuth endpoints

### Lessons
- `GET /api/lessons` - Alle Lektionen abrufen
- `POST /api/lessons` - Neue Lektion erstellen (Admin)
- `GET /api/lessons/[id]` - Einzelne Lektion abrufen
- `PUT /api/lessons/[id]` - Lektion aktualisieren (Admin)
- `DELETE /api/lessons/[id]` - Lektion löschen (Admin)

### Files (Admin)
- `GET /api/files` - Alle Dateien abrufen
- `GET /api/files?type=audio&unused=true` - Gefilterte Dateien abrufen
- `GET /api/files/stats` - Dateistatistiken abrufen
- `POST /api/files` - Neue Datei erstellen
- `DELETE /api/files/[id]` - Einzelne Datei löschen
- `DELETE /api/files/cleanup?action=old` - Alte Dateien bereinigen
- `DELETE /api/files/cleanup?action=type&type=audio` - Dateien nach Typ bereinigen
- `DELETE /api/files/cleanup` - Alle ungenutzten Dateien bereinigen

## Transkript Format

Beim Erstellen von Lektionen im Admin Dashboard verwenden Sie dieses Format:

```
Ich gehe heute ins Kino. | I'm going to the cinema today.
Möchtest du mitkommen? | Would you like to come along?
Das wäre toll! | That would be great!
```

- Eine Zeile pro Satz
- Trennen Sie deutschen Text und Übersetzung mit `|`
- Die Übersetzung ist optional

## Entwicklung

### Build für Produktion
```bash
npm run build
npm start
```

### Linting
```bash
npm run lint
```

## Anpassungen

### Farben ändern
Bearbeiten Sie `tailwind.config.ts`:

```typescript
colors: {
  primary: "#4A90E2",    // Hauptfarbe
  secondary: "#2C3E50",  // Sekundärfarbe
  accent: "#E74C3C",     // Akzentfarbe
  dark: "#1A1D29",       // Dunkler Hintergrund
}
```

### Weitere Sprachen hinzufügen
Die App ist für Deutsch optimiert, kann aber leicht für andere Sprachen angepasst werden, indem Sie:
- Die Texte in den Komponenten ändern
- Die Sprach-Metadaten aktualisieren
- Zusätzliche Sprachoptionen in den Modellen hinzufügen

## Lizenz

MIT

## Support

Bei Fragen oder Problemen erstellen Sie bitte ein Issue im Repository.

---

Erstellt mit ❤️ für Deutschlernende
