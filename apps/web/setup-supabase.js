#!/usr/bin/env node

/**
 * Supabase Setup and Verification Script
 * 
 * This script verifies that your Supabase database is properly configured
 * and provides instructions for any missing setup steps.
 */

import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Color codes for console output
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m',
  bold: '\x1b[1m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

async function main() {
  log('\n🚀 Supabase Setup Verification\n', 'bold');
  
  // Step 1: Check environment variables
  log('1. Checking environment variables...', 'blue');
  
  const envPath = path.join(__dirname, '.env');
  if (!fs.existsSync(envPath)) {
    log('❌ .env file not found!', 'red');
    log('Please create a .env file with your Supabase credentials.', 'yellow');
    return;
  }

  // Load environment variables
  const envContent = fs.readFileSync(envPath, 'utf8');
  const envVars = {};
  envContent.split('\n').forEach(line => {
    if (line.trim() && !line.startsWith('#')) {
      const [key, ...valueParts] = line.split('=');
      if (key && valueParts.length > 0) {
        envVars[key.trim()] = valueParts.join('=').trim();
      }
    }
  });

  const supabaseUrl = envVars.SUPABASE_URL;
  const supabaseAnonKey = envVars.SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    log('❌ Missing Supabase credentials in .env file!', 'red');
    log('Required variables:', 'yellow');
    log('  - SUPABASE_URL=https://your-project.supabase.co', 'yellow');
    log('  - SUPABASE_ANON_KEY=your-anon-key-here', 'yellow');
    return;
  }

  log('✅ Environment variables found', 'green');

  // Step 2: Test connection
  log('\n2. Testing Supabase connection...', 'blue');
  
  const supabase = createClient(supabaseUrl, supabaseAnonKey);
  
  try {
    // Test basic connection
    const { data, error } = await supabase.from('proposals').select('count').limit(1);
    
    if (error) {
      if (error.message.includes('relation "proposals" does not exist')) {
        log('❌ Database tables not found!', 'red');
        log('\nYou need to run the database schema in your Supabase SQL Editor.', 'yellow');
        log('Steps:', 'yellow');
        log('1. Go to your Supabase project dashboard', 'yellow');
        log('2. Navigate to SQL Editor', 'yellow');
        log('3. Copy the contents of web/supabase-schema.sql', 'yellow');
        log('4. Paste and run the SQL in the SQL Editor', 'yellow');
        log('5. Run this script again', 'yellow');
        return;
      } else {
        log(`❌ Connection error: ${error.message}`, 'red');
        return;
      }
    }

    log('✅ Successfully connected to Supabase', 'green');

  } catch (err) {
    log(`❌ Connection failed: ${err.message}`, 'red');
    return;
  }

  // Step 3: Verify database schema
  log('\n3. Verifying database schema...', 'blue');
  
  const requiredTables = ['proposals', 'voting_options', 'votes'];
  const tableStatus = {};
  
  for (const table of requiredTables) {
    try {
      const { data, error } = await supabase
        .from(table)
        .select('*')
        .limit(1);
      
      tableStatus[table] = {
        exists: !error,
        error: error?.message || null
      };
    } catch (err) {
      tableStatus[table] = {
        exists: false,
        error: err.message
      };
    }
  }

  let allTablesExist = true;
  for (const [table, status] of Object.entries(tableStatus)) {
    if (status.exists) {
      log(`  ✅ Table "${table}" - OK`, 'green');
    } else {
      log(`  ❌ Table "${table}" - Missing`, 'red');
      allTablesExist = false;
    }
  }

  if (!allTablesExist) {
    log('\n❌ Some database tables are missing!', 'red');
    log('Please run the database schema SQL in your Supabase project.', 'yellow');
    return;
  }

  // Step 4: Test write operations
  log('\n4. Testing write operations...', 'blue');
  
  try {
    const testData = {
      title: 'SETUP_TEST_DELETE_ME',
      description: 'Setup verification test - will be deleted',
      ends_at: new Date(Date.now() + 60000).toISOString(),
      is_active: false,
      total_votes: 0
    };

    const { data: proposal, error: insertError } = await supabase
      .from('proposals')
      .insert(testData)
      .select()
      .single();

    if (insertError) {
      log(`❌ Write test failed: ${insertError.message}`, 'red');
      return;
    }

    // Clean up
    await supabase.from('proposals').delete().eq('id', proposal.id);
    log('✅ Write operations working correctly', 'green');

  } catch (err) {
    log(`❌ Write test error: ${err.message}`, 'red');
    return;
  }

  // Step 5: Final summary
  log('\n🎉 Setup Complete!', 'bold');
  log('✅ All tests passed successfully', 'green');
  log('✅ Your Supabase database is ready to use', 'green');
  log('\nYou can now:', 'blue');
  log('• Start your development server: npm run dev', 'blue');
  log('• Access the admin panel at http://localhost:4000/admin', 'blue');
  log('• Test connectivity at http://localhost:4000/api/supabase-test', 'blue');
  log('• Create proposals and votes through the API', 'blue');
  
  log('\nAPI Endpoints available:', 'blue');
  log('• GET  /api/proposals - Get active proposals', 'blue');
  log('• POST /api/proposals - Create new proposal', 'blue');
  log('• POST /api/vote - Submit a vote', 'blue');
  log('• GET  /api/vote?proposalId=X - Get voting results', 'blue');
  log('• GET  /api/supabase-test - Test connectivity', 'blue');
}

main().catch(err => {
  console.error('Setup script failed:', err);
  process.exit(1);
});