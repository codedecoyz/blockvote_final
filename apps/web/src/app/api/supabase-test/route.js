import { supabase } from "../utils/supabase.js";

// Test Supabase connectivity and database schema
export async function GET() {
  try {
    // Test 1: Check if we can connect to Supabase
    const { data: connectionTest, error: connectionError } = await supabase
      .from('proposals')
      .select('count')
      .limit(1);

    if (connectionError) {
      return Response.json({ 
        success: false,
        error: 'Connection failed',
        details: connectionError.message,
        timestamp: new Date().toISOString()
      }, { status: 500 });
    }

    // Test 2: Check if all required tables exist
    const tables = ['proposals', 'voting_options', 'votes'];
    const tableTests = {};

    for (const table of tables) {
      try {
        const { data, error } = await supabase
          .from(table)
          .select('*')
          .limit(1);
        
        tableTests[table] = {
          exists: !error,
          error: error?.message || null
        };
      } catch (err) {
        tableTests[table] = {
          exists: false,
          error: err.message
        };
      }
    }

    // Test 3: Check environment variables
    const envCheck = {
      SUPABASE_URL: !!process.env.SUPABASE_URL,
      SUPABASE_ANON_KEY: !!process.env.SUPABASE_ANON_KEY,
      supabaseUrlFormat: process.env.SUPABASE_URL?.includes('supabase.co') || false
    };

    return Response.json({
      success: true,
      message: 'Supabase connectivity test completed',
      tests: {
        connection: 'Success',
        tables: tableTests,
        environment: envCheck
      },
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Supabase test failed:', error);
    return Response.json({
      success: false,
      error: 'Test failed',
      details: error.message,
      timestamp: new Date().toISOString()
    }, { status: 500 });
  }
}

// Test POST functionality
export async function POST() {
  try {
    // Try to create a test proposal (we'll delete it immediately)
    const testData = {
      title: 'TEST_PROPOSAL_DELETE_ME',
      description: 'This is a connectivity test - will be deleted immediately',
      ends_at: new Date(Date.now() + 60000).toISOString(), // 1 minute from now
      is_active: false, // Mark as inactive so it doesn't interfere
      total_votes: 0
    };

    const { data: proposal, error: insertError } = await supabase
      .from('proposals')
      .insert(testData)
      .select()
      .single();

    if (insertError) {
      return Response.json({
        success: false,
        error: 'Insert test failed',
        details: insertError.message,
        timestamp: new Date().toISOString()
      }, { status: 500 });
    }

    // Clean up - delete the test proposal
    const { error: deleteError } = await supabase
      .from('proposals')
      .delete()
      .eq('id', proposal.id);

    if (deleteError) {
      console.warn('Failed to clean up test proposal:', deleteError.message);
    }

    return Response.json({
      success: true,
      message: 'Write test completed successfully',
      testProposalId: proposal.id,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Supabase write test failed:', error);
    return Response.json({
      success: false,
      error: 'Write test failed',
      details: error.message,
      timestamp: new Date().toISOString()
    }, { status: 500 });
  }
}