# Mood Journal App - Technical Architecture Document

## 1. Architecture Design

```mermaid
graph TD
    A[User Browser] --> B[React Frontend Application]
    B --> C[Supabase SDK]
    C --> D[Supabase Service]
    B --> E[Local Storage]
    B --> F[Chart.js Library]
    B --> G[File Upload API]

    subgraph "Frontend Layer"
        B
        E
        F
        G
    end

    subgraph "Service Layer (Provided by Supabase)"
        D
    end
```

## 2. Technology Description

- Frontend: React@18 + TypeScript@5 + Vite@5 + TailwindCSS@3
- Backend: Supabase (Authentication, Database, Storage)
- Charts: Chart.js@4 + react-chartjs-2
- Additional: React Router@6, date-fns, react-calendar, framer-motion

## 3. Route Definitions

| Route | Purpose |
|-------|---------|
| / | Home page with quick entry access and recent entries |
| /new-entry | New mood entry creation with emotion selection and media upload |
| /history | Timeline and calendar view of past mood entries |
| /trends | Analytics dashboard with mood charts and insights |
| /settings | App preferences and configuration options |
| /entry/:id | Individual entry detail view with edit capabilities |

## 4. API Definitions

### 4.1 Core API

**Mood Entries Management**
```
GET /api/entries
```
Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| user_id | string | true | User identifier |
| start_date | string | false | Filter entries from date (ISO format) |
| end_date | string | false | Filter entries to date (ISO format) |
| limit | number | false | Number of entries to return (default: 50) |

Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| entries | Entry[] | Array of mood entries |
| total_count | number | Total number of entries |

```
POST /api/entries
```
Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| emotion | string | true | Selected emotion (happy, sad, anxious, etc.) |
| text_content | string | false | Journal text entry |
| photo_url | string | false | URL to uploaded photo |
| voice_note_url | string | false | URL to uploaded voice recording |
| tags | string[] | false | Array of custom tags |
| created_at | string | true | Entry timestamp (ISO format) |

Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| success | boolean | Operation status |
| entry_id | string | Created entry identifier |

Example:
```json
{
  "emotion": "happy",
  "text_content": "Had a great day at the park with friends. Feeling grateful.",
  "photo_url": "https://storage.supabase.co/...",
  "tags": ["friends", "outdoor", "grateful"],
  "created_at": "2024-01-15T14:30:00Z"
}
```

**Analytics Data**
```
GET /api/analytics/trends
```
Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| user_id | string | true | User identifier |
| period | string | false | Time period (week, month, year) |

Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| mood_trends | TrendData[] | Daily mood averages over time |
| emotion_breakdown | EmotionCount[] | Count of each emotion type |
| word_frequency | WordCount[] | Most frequent words from entries |
| insights | InsightData | Calculated statistics and patterns |

## 5. Server Architecture Diagram

```mermaid
graph TD
    A[React Components] --> B[Custom Hooks Layer]
    B --> C[Supabase Client]
    C --> D[Authentication Service]
    C --> E[Database Service]
    C --> F[Storage Service]
    
    subgraph "Frontend Architecture"
        A
        B
    end
    
    subgraph "Supabase Services"
        D
        E
        F
    end
```

## 6. Data Model

### 6.1 Data Model Definition

```mermaid
erDiagram
    USERS ||--o{ MOOD_ENTRIES : creates
    MOOD_ENTRIES ||--o{ ENTRY_ATTACHMENTS : contains
    MOOD_ENTRIES ||--o{ ENTRY_TAGS : has

    USERS {
        uuid id PK
        string email
        string name
        jsonb preferences
        timestamp created_at
        timestamp updated_at
    }
    
    MOOD_ENTRIES {
        uuid id PK
        uuid user_id FK
        string emotion
        text text_content
        timestamp entry_date
        timestamp created_at
        timestamp updated_at
    }
    
    ENTRY_ATTACHMENTS {
        uuid id PK
        uuid entry_id FK
        string attachment_type
        string file_url
        string file_name
        integer file_size
        timestamp created_at
    }
    
    ENTRY_TAGS {
        uuid id PK
        uuid entry_id FK
        string tag_name
        timestamp created_at
    }
```

### 6.2 Data Definition Language

**Users Table**
```sql
-- Create users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    preferences JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view own profile" ON users
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON users
    FOR UPDATE USING (auth.uid() = id);
```

**Mood Entries Table**
```sql
-- Create mood_entries table
CREATE TABLE mood_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    emotion VARCHAR(50) NOT NULL CHECK (emotion IN ('happy', 'sad', 'anxious', 'calm', 'excited', 'frustrated', 'peaceful', 'overwhelmed', 'grateful', 'stressed')),
    text_content TEXT,
    entry_date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_mood_entries_user_id ON mood_entries(user_id);
CREATE INDEX idx_mood_entries_entry_date ON mood_entries(entry_date DESC);
CREATE INDEX idx_mood_entries_emotion ON mood_entries(emotion);

-- Enable RLS
ALTER TABLE mood_entries ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view own entries" ON mood_entries
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own entries" ON mood_entries
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own entries" ON mood_entries
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own entries" ON mood_entries
    FOR DELETE USING (auth.uid() = user_id);
```

**Entry Attachments Table**
```sql
-- Create entry_attachments table
CREATE TABLE entry_attachments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entry_id UUID REFERENCES mood_entries(id) ON DELETE CASCADE,
    attachment_type VARCHAR(20) NOT NULL CHECK (attachment_type IN ('photo', 'voice')),
    file_url TEXT NOT NULL,
    file_name VARCHAR(255),
    file_size INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_entry_attachments_entry_id ON entry_attachments(entry_id);

-- Enable RLS
ALTER TABLE entry_attachments ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view attachments of own entries" ON entry_attachments
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM mood_entries 
            WHERE mood_entries.id = entry_attachments.entry_id 
            AND mood_entries.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can insert attachments to own entries" ON entry_attachments
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM mood_entries 
            WHERE mood_entries.id = entry_attachments.entry_id 
            AND mood_entries.user_id = auth.uid()
        )
    );
```

**Entry Tags Table**
```sql
-- Create entry_tags table
CREATE TABLE entry_tags (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entry_id UUID REFERENCES mood_entries(id) ON DELETE CASCADE,
    tag_name VARCHAR(50) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(entry_id, tag_name)
);

-- Create indexes
CREATE INDEX idx_entry_tags_entry_id ON entry_tags(entry_id);
CREATE INDEX idx_entry_tags_tag_name ON entry_tags(tag_name);

-- Enable RLS
ALTER TABLE entry_tags ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can manage tags of own entries" ON entry_tags
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM mood_entries 
            WHERE mood_entries.id = entry_tags.entry_id 
            AND mood_entries.user_id = auth.uid()
        )
    );

-- Grant permissions
GRANT SELECT ON mood_entries TO anon;
GRANT ALL PRIVILEGES ON mood_entries TO authenticated;
GRANT SELECT ON entry_attachments TO anon;
GRANT ALL PRIVILEGES ON entry_attachments TO authenticated;
GRANT SELECT ON entry_tags TO anon;
GRANT ALL PRIVILEGES ON entry_tags TO authenticated;
```