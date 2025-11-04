'use client';

import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Plus, Trash2, Save, Shield } from 'lucide-react';

export default function EditProposal({ params }) {
  const { id } = params;
  const queryClient = useQueryClient();
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    endsAt: '',
    blockchainAddress: '',
    options: ['', ''],
    isActive: true
  });
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  // Fetch existing proposal
  const { data: proposal, isLoading } = useQuery({
    queryKey: ['proposal', id],
    queryFn: async () => {
      const response = await fetch(`/api/admin/proposals/${id}`);
      if (!response.ok) {
        throw new Error('Failed to fetch proposal');
      }
      const result = await response.json();
      return result.proposal;
    },
    enabled: !!id,
  });

  // Update form when proposal loads
  useEffect(() => {
    if (proposal) {
      // Format the date for datetime-local input
      const endDate = new Date(proposal.ends_at);
      const formattedDate = endDate.toISOString().slice(0, 16);
      
      setFormData({
        title: proposal.title || '',
        description: proposal.description || '',
        endsAt: formattedDate,
        blockchainAddress: proposal.blockchain_address || '',
        options: proposal.options?.map(opt => opt.option_text) || ['', ''],
        isActive: proposal.is_active
      });
    }
  }, [proposal]);

  const updateMutation = useMutation({
    mutationFn: async (data) => {
      const response = await fetch(`/api/admin/proposals/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to update proposal');
      }
      return response.json();
    },
    onSuccess: () => {
      setError(null);
      setSuccess(true);
      queryClient.invalidateQueries({ queryKey: ['admin-proposals'] });
      queryClient.invalidateQueries({ queryKey: ['proposal', id] });
      setTimeout(() => {
        window.location.href = '/admin';
      }, 1500);
    },
    onError: (error) => {
      setError(error.message);
      setSuccess(false);
    },
  });

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleOptionChange = (index, value) => {
    const newOptions = [...formData.options];
    newOptions[index] = value;
    setFormData(prev => ({
      ...prev,
      options: newOptions
    }));
  };

  const addOption = () => {
    setFormData(prev => ({
      ...prev,
      options: [...prev.options, '']
    }));
  };

  const removeOption = (index) => {
    if (formData.options.length > 2) {
      const newOptions = formData.options.filter((_, i) => i !== index);
      setFormData(prev => ({
        ...prev,
        options: newOptions
      }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validate form
    if (!formData.title.trim() || !formData.description.trim() || !formData.endsAt) {
      setError('Please fill in all required fields');
      return;
    }

    if (formData.options.filter(opt => opt.trim()).length < 2) {
      setError('Please provide at least 2 voting options');
      return;
    }

    const filteredOptions = formData.options.filter(opt => opt.trim());
    
    updateMutation.mutate({
      title: formData.title.trim(),
      description: formData.description.trim(),
      endsAt: formData.endsAt,
      blockchainAddress: formData.blockchainAddress.trim() || null,
      options: filteredOptions,
      isActive: formData.isActive
    });
  };

  const goBack = () => {
    window.location.href = '/admin';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 p-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center text-white">
            <div className="text-lg">Loading proposal...</div>
          </div>
        </div>
      </div>
    );
  }

  if (!proposal) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 p-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center text-white">
            <h1 className="text-2xl font-bold mb-4">Proposal Not Found</h1>
            <button
              onClick={goBack}
              className="px-6 py-3 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg transition-colors"
            >
              Back to Admin
            </button>
          </div>
        </div>
      </div>
    );
  }

  const hasVotes = proposal.total_votes > 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={goBack}
            className="p-2 text-blue-400 hover:text-blue-300 hover:bg-blue-500/10 rounded-lg transition-colors"
          >
            <ArrowLeft size={24} />
          </button>
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">
              Edit Proposal
            </h1>
            <p className="text-blue-200">
              Modify proposal details and voting options
            </p>
          </div>
        </div>

        {/* Warning for proposals with votes */}
        {hasVotes && (
          <div className="bg-yellow-500/20 border border-yellow-500 text-yellow-200 px-4 py-3 rounded-lg mb-6">
            <div className="flex items-center gap-2">
              <Shield size={20} />
              <span>
                <strong>Warning:</strong> This proposal has {proposal.total_votes} votes. 
                Changing voting options may affect the integrity of the voting process.
              </span>
            </div>
          </div>
        )}

        {/* Success Message */}
        {success && (
          <div className="bg-green-500/20 border border-green-500 text-green-200 px-4 py-3 rounded-lg mb-6">
            <div className="flex items-center gap-2">
              <Shield size={20} />
              <span>Proposal updated successfully! Redirecting to admin dashboard...</span>
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="bg-red-500/20 border border-red-500 text-red-200 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-white/10 backdrop-blur-lg rounded-xl border border-white/20 p-8">
          {/* Active Status */}
          <div className="mb-6">
            <label className="flex items-center gap-3 text-white font-medium">
              <input
                type="checkbox"
                checked={formData.isActive}
                onChange={(e) => handleInputChange('isActive', e.target.checked)}
                className="w-4 h-4 text-cyan-500 bg-white/5 border-white/20 rounded focus:ring-cyan-400 focus:ring-2"
              />
              Proposal is Active
            </label>
            <p className="text-gray-400 text-sm mt-1">
              Inactive proposals won't be shown to voters
            </p>
          </div>

          {/* Title */}
          <div className="mb-6">
            <label className="block text-white font-medium mb-2">
              Proposal Title *
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => handleInputChange('title', e.target.value)}
              placeholder="Enter the proposal title"
              className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400"
              maxLength={255}
            />
          </div>

          {/* Description */}
          <div className="mb-6">
            <label className="block text-white font-medium mb-2">
              Description *
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              placeholder="Provide a detailed description of what voters are deciding on"
              rows={4}
              className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 resize-none"
            />
          </div>

          {/* End Date */}
          <div className="mb-6">
            <label className="block text-white font-medium mb-2">
              Voting End Date *
            </label>
            <input
              type="datetime-local"
              value={formData.endsAt}
              onChange={(e) => handleInputChange('endsAt', e.target.value)}
              className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400"
            />
          </div>

          {/* Blockchain Address */}
          <div className="mb-6">
            <label className="block text-white font-medium mb-2">
              Blockchain Address (Optional)
            </label>
            <input
              type="text"
              value={formData.blockchainAddress}
              onChange={(e) => handleInputChange('blockchainAddress', e.target.value)}
              placeholder="0x... (for blockchain verification)"
              className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 font-mono"
            />
            <p className="text-gray-400 text-sm mt-1">
              Optional blockchain address for smart contract integration
            </p>
          </div>

          {/* Voting Options */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <label className="block text-white font-medium">
                Voting Options * (minimum 2)
              </label>
              <button
                type="button"
                onClick={addOption}
                className="flex items-center gap-2 px-3 py-2 bg-cyan-500/20 text-cyan-400 rounded-lg hover:bg-cyan-500/30 transition-colors"
              >
                <Plus size={16} />
                Add Option
              </button>
            </div>
            
            <div className="space-y-3">
              {formData.options.map((option, index) => (
                <div key={index} className="flex gap-3">
                  <input
                    type="text"
                    value={option}
                    onChange={(e) => handleOptionChange(index, e.target.value)}
                    placeholder={`Option ${index + 1}`}
                    className="flex-1 px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400"
                  />
                  {formData.options.length > 2 && (
                    <button
                      type="button"
                      onClick={() => removeOption(index)}
                      className="p-3 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors"
                      disabled={hasVotes}
                      title={hasVotes ? "Cannot remove options from proposals with votes" : "Remove option"}
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              ))}
            </div>
            
            {hasVotes && (
              <p className="text-yellow-400 text-sm mt-2">
                ⚠️ Be careful when modifying options on proposals that already have votes
              </p>
            )}
          </div>

          {/* Submit Button */}
          <div className="flex gap-4">
            <button
              type="button"
              onClick={goBack}
              className="px-6 py-3 bg-white/5 text-white border border-white/20 rounded-lg hover:bg-white/10 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={updateMutation.isPending}
              className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-cyan-500 hover:bg-cyan-600 text-white font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {updateMutation.isPending ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Updating...
                </>
              ) : (
                <>
                  <Save size={20} />
                  Update Proposal
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}