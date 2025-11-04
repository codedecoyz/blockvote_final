import { supabase } from "../utils/supabase.js";

// Get all active proposals
export async function GET() {
  try {
    const now = new Date().toISOString();
    
    const { data: proposals, error: proposalsError } = await supabase
      .from('proposals')
      .select('*')
      .eq('is_active', true)
      .gt('ends_at', now)
      .order('created_at', { ascending: false });

    if (proposalsError) throw proposalsError;

    // Fetch options for each proposal
    const proposalsWithOptions = await Promise.all(
      proposals.map(async (proposal) => {
        const { data: options, error: optionsError } = await supabase
          .from('voting_options')
          .select('*')
          .eq('proposal_id', proposal.id)
          .order('id');

        if (optionsError) throw optionsError;

        return {
          ...proposal,
          options: options || [],
        };
      })
    );

    return Response.json({ proposals: proposalsWithOptions });
  } catch (error) {
    console.error('Error fetching proposals:', error);
    return Response.json({ error: 'Failed to fetch proposals' }, { status: 500 });
  }
}

// Create new proposal
export async function POST(request) {
  try {
    const { title, description, endsAt, options, blockchainAddress } = await request.json();

    if (!title || !description || !endsAt || !options || options.length < 2) {
      return Response.json({ error: 'Missing required fields or insufficient options' }, { status: 400 });
    }

    const { data: proposal, error: proposalError } = await supabase
      .from('proposals')
      .insert({
        title,
        description,
        ends_at: endsAt,
        blockchain_address: blockchainAddress || null,
        is_active: true,
        total_votes: 0,
      })
      .select()
      .single();

    if (proposalError) throw proposalError;

    // Insert voting options
    const optionsToInsert = options.map(option => ({
      proposal_id: proposal.id,
      option_text: option,
      vote_count: 0,
    }));

    const { error: optionsError } = await supabase
      .from('voting_options')
      .insert(optionsToInsert);

    if (optionsError) throw optionsError;

    return Response.json({ proposal });
  } catch (error) {
    console.error('Error creating proposal:', error);
    return Response.json({ error: 'Failed to create proposal' }, { status: 500 });
  }
}
