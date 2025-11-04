# Supabase Migration Guide

This guide will help you migrate from Neon database to Supabase.

## Prerequisites

1. Create a Supabase account at https://supabase.com
2. Create a new project in Supabase

## Step 1: Run Database Schema

1. Go to your Supabase project dashboard
2. Navigate to SQL Editor
3. Copy the contents of `web/supabase-schema.sql`
4. Paste and run the SQL in the SQL Editor

This will create all necessary tables, indexes, and Row Level Security policies.

## Step 2: Configure Environment Variables

### For Web App

1. Copy `web/.env.example` to `web/.env`
2. Fill in your Supabase credentials:
   ```
   SUPABASE_URL=https://your-project.supabase.co
   SUPABASE_ANON_KEY=your-anon-key-here
   ```

You can find these values in:
- Supabase Dashboard → Settings → API

### For Mobile App

Mobile app uses the same backend API (web app), so no additional configuration needed.

## Step 3: Test the Application

### Web App
```bash
cd web
npm run dev
```

### Mobile App
```bash
cd mobile
npm start
```

## API Endpoints

All API endpoints have been updated to use Supabase:

- `GET /api/proposals` - Get all active proposals
- `POST /api/proposals` - Create a new proposal
- `GET /api/admin/proposals?id=X` - Get single proposal (admin)
- `PUT /api/admin/proposals?id=X` - Update proposal (admin)
- `DELETE /api/admin/proposals?id=X` - Delete proposal (admin)
- `POST /api/vote` - Submit a vote
- `GET /api/vote?proposalId=X` - Get voting results

## Database Schema

### Tables Created:

1. **proposals**
   - id (primary key)
   - title
   - description
   - ends_at
   - blockchain_address
   - is_active
   - total_votes
   - chain_txn_hash
   - created_at
   - updated_at

2. **voting_options**
   - id (primary key)
   - proposal_id (foreign key)
   - option_text
   - vote_count
   - created_at

3. **votes**
   - id (primary key)
   - proposal_id (foreign key)
   - option_id (foreign key)
   - voter_address
   - blockchain_tx_hash
   - created_at

## Security

Row Level Security (RLS) is enabled on all tables with public access policies. You can customize these policies in the Supabase dashboard based on your authentication needs.

## Troubleshooting

### Connection Issues
- Verify your SUPABASE_URL and SUPABASE_ANON_KEY are correct
- Check that your Supabase project is active

### Database Errors
- Make sure you ran the schema migration SQL
- Check Supabase logs in the dashboard for detailed error messages

### Mobile App Issues
- Mobile app connects to the web API, so ensure web app is running properly
- Check that EXPO_PUBLIC_BASE_URL points to your web app
