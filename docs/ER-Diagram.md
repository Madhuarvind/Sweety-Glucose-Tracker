# Database model

```mermaid
erDiagram
    USERS ||--o{ READINGS : records
    USERS {
        int id PK
        text name
        text email UK
        text password_hash
        timestamptz created_at
    }
    READINGS {
        int id PK
        int user_id FK
        date reading_date
        text time_slot
        int glucose_value
        timestamptz created_at
        timestamptz updated_at
    }
```

UNIQUE(user_id, reading_date, time_slot). CHECK on four permitted slots and range 40–600. Deleting a user cascades to their readings.
