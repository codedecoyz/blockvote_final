// Create test proposals and voting options in Supabase database
import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

console.log('🚀 Creating test data in Supabase...\n');

// Read environment variables from .env file
const envPath = path.join(process.cwd(), '.env');
const envVars = {};

if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  envContent.split('\n').forEach(line => {
    const [key, value] = line.split('=');
    if (key && value) {
      envVars[key.trim()] = value.trim();
    }
  });
}

const SUPABASE_URL = envVars.SUPABASE_URL || process.env.SUPABASE_URL;
const SUPABASE_ANON_KEY = envVars.SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.error('❌ Missing Supabase environment variables!');
  console.error('   SUPABASE_URL:', SUPABASE_URL ? '✅ Found' : '❌ Missing');
  console.error('   SUPABASE_ANON_KEY:', SUPABASE_ANON_KEY ? '✅ Found' : '❌ Missing');
  process.exit(1);
}

// Initialize Supabase client
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function createTestData() {
  try {
    // Test 1: Check connection
    console.log('📡 Testing Supabase connection...');
    const { data: connectionTest, error: connectionError } = await supabase
      .from('proposals')
      .select('count')
      .limit(1);

    if (connectionError) {
      console.error('❌ Connection failed:', connectionError);
      return;
    }
    console.log('✅ Connected to Supabase successfully\n');

    // Test 2: Create a test proposal
    console.log('📝 Creating test proposal...');
    const testProposal = {
      title: 'Test Proposal: Favorite Programming Language',
      description: 'Vote for your favorite programming language! This is a test proposal to verify the mobile app functionality.',
      ends_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days from now
      is_active: true,
      total_votes: 0
    };

    const { data: proposal, error: proposalError } = await supabase
      .from('proposals')
      .insert(testProposal)
      .select()
      .single();

    if (proposalError) {
      console.error('❌ Failed to create proposal:', proposalError);
      return;
    }

    console.log('✅ Test proposal created successfully!');
    console.log(`   ID: ${proposal.id}`);
    console.log(`   Title: ${proposal.title}\n`);

    // Test 3: Create voting options
    console.log('🗳️  Creating voting options...');
    const votingOptions = [
      {
        proposal_id: proposal.id,
        option_text: 'JavaScript',
        vote_count: 0
      },
      {
        proposal_id: proposal.id,
        option_text: 'Python',
        vote_count: 0
      },
      {
        proposal_id: proposal.id,
        option_text: 'TypeScript',
        vote_count: 0
      },
      {
        proposal_id: proposal.id,
        option_text: 'Go',
        vote_count: 0
      }
    ];

    const { data: options, error: optionsError } = await supabase
      .from('voting_options')
      .insert(votingOptions)
      .select();

    if (optionsError) {
      console.error('❌ Failed to create voting options:', optionsError);
      return;
    }

    console.log(`✅ Created ${options.length} voting options:`);
    options.forEach(option => {
      console.log(`   - ${option.option_text} (ID: ${option.id})`);
    });

    // Test 4: Verify data can be fetched
    console.log('\n📊 Verifying data can be fetched...');
    const { data: fetchedProposal, error: fetchError } = await supabase
      .from('proposals')
      .select(`
        *,
        voting_options (*)
      `)
      .eq('id', proposal.id)
      .single();

    if (fetchError) {
      console.error('❌ Failed to fetch proposal:', fetchError);
      return;
    }

    console.log('✅ Data verification successful!');
    console.log(`   Proposal: ${fetchedProposal.title}`);
    console.log(`   Options: ${fetchedProposal.voting_options.length}`);
    console.log(`   Active: ${fetchedProposal.is_active}`);
    console.log(`   Ends at: ${new Date(fetchedProposal.ends_at).toLocaleDateString()}`);

    console.log('\n🎉 Test data creation completed successfully!');
    console.log('📱 The mobile app should now be able to load this test proposal.');

  } catch (error) {
    console.error('💥 Unexpected error:', error);
  }
}

// Run the script
createTestData();