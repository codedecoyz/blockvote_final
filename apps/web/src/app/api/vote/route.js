import { supabase } from "@/app/api/utils/supabase";

// Submit a vote
export async function POST(request) {
  try {
    const { proposalId, optionId, voterAddress, blockchainTxHash } = await request.json();

    if (!proposalId || !optionId || !voterAddress) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Check if proposal is still active
    const now = new Date().toISOString();
    const { data: proposal, error: proposalError } = await supabase
      .from('proposals')
      .select('*')
      .eq('id', proposalId)
      .eq('is_active', true)
      .gt('ends_at', now)
      .single();

    if (proposalError || !proposal) {
      return Response.json({ error: 'Proposal not found or voting has ended' }, { status: 404 });
    }

    // Check if user has already voted
    const { data: existingVote } = await supabase
      .from('votes')
      .select('*')
      .eq('proposal_id', proposalId)
      .eq('voter_address', voterAddress)
      .single();

    if (existingVote) {
      return Response.json({ error: 'You have already voted on this proposal' }, { status: 400 });
    }

    // Insert the vote
    const { data: vote, error: voteError } = await supabase
      .from('votes')
      .insert({
        proposal_id: proposalId,
        option_id: optionId,
        voter_address: voterAddress,
        blockchain_tx_hash: blockchainTxHash || null,
      })
      .select()
      .single();

    if (voteError) throw voteError;

    // Update vote count for the option
    const { data: option } = await supabase
      .from('voting_options')
      .select('vote_count')
      .eq('id', optionId)
      .single();

    const { error: updateOptionError } = await supabase
      .from('voting_options')
      .update({ vote_count: (option?.vote_count || 0) + 1 })
      .eq('id', optionId);

    if (updateOptionError) throw updateOptionError;

    // Update total votes for the proposal
    const { error: updateProposalError } = await supabase
      .from('proposals')
      .update({ total_votes: proposal.total_votes + 1 })
      .eq('id', proposalId);

    if (updateProposalError) throw updateProposalError;

    return Response.json({ 
      vote, 
      message: 'Vote recorded successfully',
      blockchainTxHash: blockchainTxHash || null
    });
  } catch (error) {
    console.error('Error recording vote:', error);
    return Response.json({ error: 'Failed to record vote' }, { status: 500 });
  }
}

// Get voting results for a proposal
export async function GET(request) {
  try {
    const url = new URL(request.url);
    const proposalId = url.searchParams.get('proposalId');

    if (!proposalId) {
      return Response.json({ error: 'Proposal ID required' }, { status: 400 });
    }

    const { data: proposal, error: proposalError } = await supabase
      .from('proposals')
      .select('*')
      .eq('id', proposalId)
      .single();

    if (proposalError || !proposal) {
      return Response.json({ error: 'Proposal not found' }, { status: 404 });
    }

    const { data: options, error: optionsError } = await supabase
      .from('voting_options')
      .select('*')
      .eq('proposal_id', proposalId)
      .order('vote_count', { ascending: false });

    if (optionsError) throw optionsError;

    // Calculate percentages
    const optionsWithPercentage = options.map(option => ({
      ...option,
      percentage: proposal.total_votes > 0 
        ? Math.round((option.vote_count / proposal.total_votes) * 1000) / 10
        : 0
    }));

    return Response.json({ 
      proposal: {
        ...proposal,
        options: optionsWithPercentage
      }
    });
  } catch (error) {
    console.error('Error fetching voting results:', error);
    return Response.json({ error: 'Failed to fetch voting results' }, { status: 500 });
  }
}
