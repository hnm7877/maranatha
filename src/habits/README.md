# Module Habits - API Documentation

Ce module gère les fonctionnalités de suivi d'habitudes pour l'application Maranatha. Il comprend trois entités principales : **UserProfile**, **Habit** et **Badge**.

## Structure

```
habits/
├── schemas/          # Schémas MongoDB
│   ├── user-profile.schema.ts
│   ├── habit.schema.ts
│   └── badge.schema.ts
├── dto/              # Data Transfer Objects
│   ├── create-user-profile.dto.ts
│   ├── update-user-profile.dto.ts
│   ├── create-habit.dto.ts
│   ├── update-habit.dto.ts
│   ├── complete-habit.dto.ts
│   ├── create-badge.dto.ts
│   └── update-badge.dto.ts
├── services/         # Logique métier
│   ├── user-profile.service.ts
│   ├── habit.service.ts
│   └── badge.service.ts
├── controllers/      # Endpoints API
│   ├── user-profile.controller.ts
│   ├── habit.controller.ts
│   └── badge.controller.ts
└── habits.module.ts  # Module NestJS
```

## Endpoints API

### User Profiles (`/user-profiles`)

- `POST /user-profiles` - Créer un nouveau profil utilisateur
- `GET /user-profiles` - Récupérer tous les profils
- `GET /user-profiles/:id` - Récupérer un profil par ID
- `GET /user-profiles/email/:email` - Récupérer un profil par email
- `PATCH /user-profiles/:id` - Mettre à jour un profil
- `POST /user-profiles/:id/experience?points=10` - Ajouter des points d'expérience
- `POST /user-profiles/:id/badges/:badgeId` - Débloquer un badge
- `DELETE /user-profiles/:id` - Supprimer un profil

### Habits (`/habits`)

- `POST /habits` - Créer une nouvelle habitude
- `GET /habits` - Récupérer toutes les habitudes (optionnel: `?userId=xxx`)
- `GET /habits/user/:userId` - Récupérer les habitudes d'un utilisateur (optionnel: `?isActive=true`)
- `GET /habits/:id` - Récupérer une habitude par ID
- `GET /habits/:id/completion-rate` - Récupérer le taux de complétion
- `PATCH /habits/:id` - Mettre à jour une habitude
- `POST /habits/:id/complete` - Marquer une habitude comme complétée
- `POST /habits/:id/uncomplete?date=2024-01-15` - Annuler la complétion
- `DELETE /habits/:id` - Supprimer une habitude

### Badges (`/badges`)

- `POST /badges` - Créer un nouveau badge
- `POST /badges/initialize` - Initialiser les badges par défaut
- `GET /badges` - Récupérer tous les badges (optionnel: `?type=streak`)
- `GET /badges/:id` - Récupérer un badge par ID
- `PATCH /badges/:id` - Mettre à jour un badge
- `DELETE /badges/:id` - Supprimer un badge

## Modèles de données

### UserProfile

```typescript
{
  id: string;                    // ID unique (Firebase UID ou personnalisé)
  email: string;                 // Email (unique, lowercase)
  displayName?: string;           // Nom d'affichage
  photoUrl?: string;              // URL de la photo de profil
  level: number;                  // Niveau (défaut: 1)
  experiencePoints: number;       // Points d'expérience actuels
  totalPoints: number;            // Total de points accumulés
  unlockedBadges: string[];       // Liste des IDs de badges débloqués
  createdAt: Date;                // Date de création
  lastActiveAt: Date;             // Dernière activité
  preferences: Map<string, any>;  // Préférences utilisateur
}
```

### Habit

```typescript
{
  id: string;                     // ID unique
  userId: string;                  // ID de l'utilisateur propriétaire
  title: string;                  // Titre de l'habitude
  description?: string;            // Description
  category: HabitCategory;        // health, fitness, learning, etc.
  icon: string;                    // Icône (emoji ou nom)
  color: number;                   // Couleur (entier Flutter)
  frequency: HabitFrequency;       // daily, weekly, custom
  daysOfWeek?: number[];          // [0-6] pour custom (0=Dimanche)
  reminderTime?: {                // Heure de rappel
    hour: number;
    minute: number;
  };
  durationMinutes?: number;        // Durée en minutes
  createdAt: Date;
  updatedAt: Date;
  isActive: boolean;               // Habitude active/inactive
  currentStreak: number;          // Série actuelle (jours)
  longestStreak: number;          // Plus longue série
  totalCompletions: number;       // Total de complétions
  completions: Map<string, boolean>; // "YYYY-MM-DD" -> true/false
}
```

### Badge

```typescript
{
  id: string;                     // ID unique
  name: string;                   // Nom du badge
  description: string;            // Description
  icon: string;                   // Icône (emoji)
  type: BadgeType;                // streak, completion, milestone, special
  requiredValue: number;          // Valeur requise (ex: 7 jours)
  pointsReward: number;           // Points récompense
  color?: string;                 // Couleur (optionnel)
}
```

## Fonctionnalités

### Calcul automatique des séries (Streaks)

Le service `HabitService` calcule automatiquement les séries lors de la complétion d'une habitude :
- **currentStreak** : Jours consécutifs depuis aujourd'hui
- **longestStreak** : Plus longue série jamais atteinte

### Système de points et niveaux

- **Points d'expérience** : Ajoutés via `addExperiencePoints()`
- **Niveaux** : Calculés automatiquement (1 niveau = 100 XP)
- **Badges** : Débloqués via `unlockBadge()`

### Badges par défaut

Le système inclut 12 badges prédéfinis :
- **Séries** : 3, 7, 30, 100 jours
- **Complétions** : 10, 50, 100, 500 habitudes
- **Jalons** : 5, 10 habitudes créées
- **Spéciaux** : Lève-tôt, Oiseau de nuit

Initialisez-les avec : `POST /badges/initialize`

## Migration depuis Firebase

Les modèles ont été adaptés de Firebase/Firestore vers MongoDB :
- `Timestamp` → `Date`
- `DocumentReference` → `ObjectId` ou `string`
- Structure des données préservée pour compatibilité avec le frontend Flutter

## Notes techniques

- Les schémas utilisent `timestamps: true` pour `createdAt` et `updatedAt` automatiques
- Les index sont créés sur `userId`, `email`, et `id` pour optimiser les requêtes
- Les validations sont gérées via `class-validator` dans les DTOs
- La documentation Swagger est disponible via `/api` (si configuré)

