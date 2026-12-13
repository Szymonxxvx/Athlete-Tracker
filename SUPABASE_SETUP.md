# Athlete Tracker - Supabase Cloud Setup

## Configuration

Athlete Tracker uses Supabase for cloud synchronization of all data:
- Athletes and their PIN codes
- Sports tests and measurements
- Match records
- Training notes
- Weekly ratings
- Gym workouts
- Settings and norms

**Current Configuration:**
- **Supabase Project URL:** `https://huasjbtenfshqdxchdyk.supabase.co`
- **Data Row ID:** `athlete_tracker_main` (unique to Athlete Tracker)
- **Table Name:** `app_state`

## First-Time Setup

### 1. Create the Database Table

Go to your **Supabase Project** > **SQL Editor** and run this query:

```sql
-- Create app_state table for Athlete Tracker
CREATE TABLE IF NOT EXISTS app_state (
  id TEXT PRIMARY KEY,
  payload JSONB NOT NULL,
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE app_state ENABLE ROW LEVEL SECURITY;

-- Allow public read/write access (required for client-side app)
CREATE POLICY "Allow public access" ON app_state 
  FOR ALL 
  USING (true) 
  WITH CHECK (true);
```

### 2. Verify Connection

- Restart the Athlete Tracker application
- Look for the status indicator in the top-right corner
- It should show "☁️ Połączono z chmurą na żywo" (Cloud Connected Live)

## Important Notes

### Data Separation

If you have other projects using the same Supabase account:
- **Athlete Tracker** uses: `athlete_tracker_main`
- **Rudzik Football** should use: `rudzik_football_main` or similar unique ID

This prevents data conflicts and accidental overwrites.

### Offline Mode

The application works perfectly offline:
- All data is synced to your browser's local storage
- When internet is restored, data automatically syncs to cloud
- **Local data is NEVER deleted** due to cloud sync failures

### PIN Code Protection

- Each athlete's PIN code is auto-generated and stored locally
- PINs are preserved even if cloud sync fails
- Regeneration only happens if a PIN is missing

### Troubleshooting

**"⚠️ Błąd chmury" (Cloud Error) message?**
- Check your internet connection
- Verify the Supabase table exists (see "Create the Database Table" above)
- Check Supabase project is active

**Data not syncing?**
- If the table doesn't exist, the app still works offline
- Once you create the table, data will sync automatically
- No manual export/import needed

## SQL Query Reference

### View all Athlete Tracker data:
```sql
SELECT * FROM app_state WHERE id = 'athlete_tracker_main';
```

### Update timestamp:
```sql
UPDATE app_state SET updated_at = NOW() WHERE id = 'athlete_tracker_main';
```

### Delete all Athlete Tracker data (use with caution):
```sql
DELETE FROM app_state WHERE id = 'athlete_tracker_main';
```
