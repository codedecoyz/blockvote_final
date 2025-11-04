import { supabase } from "../../../utils/supabase.js";

// Get single proposal for editing
export async function GET(request, { params }) {
  try {
    const { id } = params;

    const { data: proposal, error: proposalError } = await supabase
      .from('proposals')
      .select('*')
      .eq('id', id)
      .single();

    if (proposalError || !proposal) {
      return Response.json({ error: 'Proposal not found' }, { status: 404 });
    }

    const { data: options, error: optionsError } = await supabase
      .from('voting_options')
      .select('*')
      .eq('proposal_id', id)
      .order('id');

    if (optionsError) throw optionsError;

    return Response.json({ 
      proposal: {
        ...proposal,
        options: options || []
      }
    });
  } catch (error) {
    console.error('Error fetching proposal:', error);
    return Response.json({ error: 'Failed to fetch proposal' }, { status: 500 });
  }
}

// Update proposal
export async function PUT(request, { params }) {
  try {
    const { id } = params;
    const { title, description, endsAt, blockchainAddress, options, isActive } = await request.json();

    if (!title || !description || !endsAt || !options || options.length < 2) {
      return Response.json({ error: 'Missing required fields or insufficient options' }, { status: 400 });
    }

    // Update proposal
    const { data: updatedProposal, error: updateError } = await supabase
      .from('proposals')
      .update({
        title,
        description,
        ends_at: endsAt,
        blockchain_address: blockchainAddress || null,
        is_active: isActive,
      })
      .eq('id', id)
      .select()
      .single();

    if (updateError || !updatedProposal) {
      return Response.json({ error: 'Proposal not found' }, { status: 404 });
    }

    // Delete existing options
    const { error: deleteError } = await supabase
      .from('voting_options')
      .delete()
      .eq('proposal_id', id);

    if (deleteError) throw deleteError;

    // Insert new voting options
    const optionsToInsert = options.map(option => ({
      proposal_id: parseInt(id),
      option_text: option,
      vote_count: 0,
    }));

    const { error: insertError } = await supabase
      .from('voting_options')
      .insert(optionsToInsert);

    if (insertError) throw insertError;

    return Response.json({ proposal: updatedProposal });
  } catch (error) {
    console.error('Error updating proposal:', error);
    return Response.json({ error: 'Failed to update proposal' }, { status: 500 });
  }
}

// Delete proposal
export async function DELETE(request, { params }) {
  try {
    const { id } = params;

    // Delete proposal (cascade will handle options and votes)
    const { data: deletedProposal, error: deleteError } = await supabase
      .from('proposals')
      .delete()
      .eq('id', id)
      .select()
      .single();

    if (deleteError || !deletedProposal) {
      return Response.json({ error: 'Proposal not found' }, { status: 404 });
    }

    return Response.json({ message: 'Proposal deleted successfully' });
  } catch (error) {
    console.error('Error deleting proposal:', error);
    return Response.json({ error: 'Failed to delete proposal' }, { status: 500 });
  }
}