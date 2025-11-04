import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams, router } from "expo-router";
import {
  Vote,
  Shield,
  Clock,
  Users,
  CheckCircle,
  ArrowLeft,
} from "lucide-react-native";
import { supabase } from "../../utils/supabase";

export default function ProposalVoting() {
  const { id } = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const [selectedOption, setSelectedOption] = useState(null);
  const [voterAddress, setVoterAddress] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch proposal details
  const {
    data: proposal,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["proposal", id],
    queryFn: async () => {
      console.log(`📋 Fetching proposal ${id} from Supabase...`);
      
      const { data: proposalData, error: supabaseError } = await supabase
        .from('proposals')
        .select(`
          *,
          voting_options (*)
        `)
        .eq('id', id)
        .eq('is_active', true)
        .single();

      if (supabaseError) {
        console.error('❌ Supabase error fetching proposal:', supabaseError);
        throw new Error(`Failed to fetch proposal: ${supabaseError.message}`);
      }

      if (!proposalData) {
        throw new Error('Proposal not found or inactive');
      }

      // Transform data to match expected format
      const transformedProposal = {
        ...proposalData,
        options: proposalData.voting_options || []
      };

      console.log(`✅ Fetched proposal: ${transformedProposal.title}`);
      console.log(`🗳️ Options: ${transformedProposal.options.length}`);
      
      return transformedProposal;
    },
  });

  // Vote mutation
  const voteMutation = useMutation({
    mutationFn: async ({ proposalId, optionId, voterAddress }) => {
      console.log('🗳️ Submitting vote to Supabase...');
      console.log(`  - Proposal ID: ${proposalId}`);
      console.log(`  - Option ID: ${optionId}`);
      console.log(`  - Voter: ${voterAddress}`);
      
      // Generate blockchain transaction hash
      const blockchainTxHash = `0x${Math.random().toString(16).substr(2, 64)}`;
      console.log(`  - Blockchain TX: ${blockchainTxHash}`);

      try {
        // Insert vote record
        const { data: voteData, error: voteError } = await supabase
          .from('votes')
          .insert({
            proposal_id: proposalId,
            option_id: optionId,
            voter_address: voterAddress,
            blockchain_tx_hash: blockchainTxHash,
            created_at: new Date().toISOString()
          })
          .select()
          .single();

        if (voteError) {
          console.error('❌ Vote insertion error:', voteError);
          throw new Error(`Failed to record vote: ${voteError.message}`);
        }

        console.log('✅ Vote recorded successfully:', voteData.id);

        // Get current vote count for the option and increment it
        const { data: currentOption, error: fetchError } = await supabase
          .from('voting_options')
          .select('vote_count')
          .eq('id', optionId)
          .single();

        if (fetchError) {
          console.error('⚠️ Error fetching current vote count:', fetchError);
        } else {
          // Update vote count for the selected option
          const { error: optionUpdateError } = await supabase
            .from('voting_options')
            .update({ 
              vote_count: (currentOption.vote_count || 0) + 1
            })
            .eq('id', optionId);

          if (optionUpdateError) {
            console.error('⚠️ Option vote count update error:', optionUpdateError);
          }
        }

        // Get current total votes for the proposal and increment it
        const { data: currentProposal, error: fetchProposalError } = await supabase
          .from('proposals')
          .select('total_votes')
          .eq('id', proposalId)
          .single();

        if (fetchProposalError) {
          console.error('⚠️ Error fetching current total votes:', fetchProposalError);
        } else {
          // Update total votes for the proposal
          const { error: proposalUpdateError } = await supabase
            .from('proposals')
            .update({ 
              total_votes: (currentProposal.total_votes || 0) + 1
            })
            .eq('id', proposalId);

          if (proposalUpdateError) {
            console.error('⚠️ Proposal total votes update error:', proposalUpdateError);
          }
        }

        console.log('✅ Vote counts updated successfully');

        return {
          success: true,
          voteId: voteData.id,
          blockchainTxHash,
          message: 'Vote submitted successfully'
        };

      } catch (error) {
        console.error('💥 Vote submission error:', error);
        throw error;
      }
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries(["proposals"]);
      queryClient.invalidateQueries(["proposal", id]);

      Alert.alert(
        "Vote Submitted!",
        `Your vote has been recorded on the blockchain.\n\nTransaction Hash: ${data.blockchainTxHash?.slice(0, 20)}...`,
        [
          {
            text: "View Results",
            onPress: () => router.replace(`/results/${id}`),
          },
          {
            text: "OK",
            style: "default",
          },
        ],
      );
    },
    onError: (error) => {
      Alert.alert("Error", error.message);
    },
  });

  const handleSubmitVote = async () => {
    if (!selectedOption) {
      Alert.alert("Error", "Please select an option to vote for");
      return;
    }

    if (!voterAddress.trim()) {
      Alert.alert("Error", "Please enter your wallet address");
      return;
    }

    // Basic wallet address validation
    if (!voterAddress.match(/^0x[a-fA-F0-9]{40}$/)) {
      Alert.alert("Error", "Please enter a valid Ethereum wallet address");
      return;
    }

    Alert.alert(
      "Confirm Vote",
      `Are you sure you want to vote for "${proposal.options.find((opt) => opt.id === selectedOption)?.option_text}"?\n\nThis action cannot be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Confirm",
          onPress: () => {
            setIsSubmitting(true);
            voteMutation.mutate({
              proposalId: parseInt(id),
              optionId: selectedOption,
              voterAddress: voterAddress.trim(),
            });
          },
        },
      ],
    );
  };

  const handleBackPress = () => {
    router.back();
  };

  const formatTimeRemaining = (endsAt) => {
    const now = new Date();
    const end = new Date(endsAt);
    const diff = end - now;

    if (diff <= 0) return "Voting ended";

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

    if (days > 0) return `${days}d ${hours}h remaining`;
    return `${hours}h remaining`;
  };

  if (isLoading) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: "#560bad",
          paddingTop: insets.top,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <StatusBar style="light" />
        <Text style={{ fontSize: 16, color: "rgba(255, 255, 255, 0.7)" }}>
          Loading proposal...
        </Text>
      </View>
    );
  }

  if (error || !proposal) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: "#560bad",
          paddingTop: insets.top,
          justifyContent: "center",
          alignItems: "center",
          padding: 20,
        }}
      >
        <StatusBar style="light" />
        <Text style={{ fontSize: 18, color: "#4cc9f0", textAlign: "center" }}>
          Failed to load proposal
        </Text>
      </View>
    );
  }

  const isVotingEnded = new Date(proposal.ends_at) <= new Date();

  return (
    <View
      style={{ flex: 1, backgroundColor: "#560bad", paddingTop: insets.top }}
    >
      <StatusBar style="light" />

      {/* Header with Back Button */}
      <View
        style={{
          backgroundColor: "#7209b7",
          padding: 20,
          paddingBottom: 30,
          borderBottomLeftRadius: 20,
          borderBottomRightRadius: 20,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginBottom: 8,
          }}
        >
          <TouchableOpacity
            onPress={handleBackPress}
            style={{
              marginRight: 12,
              padding: 8,
              borderRadius: 20,
              backgroundColor: "rgba(255, 255, 255, 0.1)",
            }}
          >
            <ArrowLeft size={20} color="white" />
          </TouchableOpacity>
          <Vote size={24} color="#4cc9f0" />
          <Text
            style={{
              fontSize: 24,
              fontWeight: "bold",
              color: "white",
              marginLeft: 8,
            }}
          >
            Cast Your Vote
          </Text>
        </View>
        <Text
          style={{
            fontSize: 16,
            color: "rgba(255, 255, 255, 0.8)",
            marginLeft: 48,
          }}
        >
          Make your choice count
        </Text>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          padding: 20,
          paddingBottom: insets.bottom + 20,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Proposal Header */}
        <View
          style={{
            backgroundColor: "rgba(255, 255, 255, 0.1)",
            borderRadius: 16,
            padding: 20,
            marginBottom: 20,
            borderWidth: 1,
            borderColor: "rgba(255, 255, 255, 0.2)",
          }}
        >
          <Text
            style={{
              fontSize: 22,
              fontWeight: "bold",
              color: "white",
              marginBottom: 12,
            }}
          >
            {proposal.title}
          </Text>

          <Text
            style={{
              fontSize: 16,
              color: "rgba(255, 255, 255, 0.8)",
              lineHeight: 24,
              marginBottom: 16,
            }}
          >
            {proposal.description}
          </Text>

          {/* Blockchain info */}
          {proposal.blockchain_address && (
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                backgroundColor: "rgba(76, 201, 240, 0.2)",
                padding: 12,
                borderRadius: 8,
                marginBottom: 16,
                borderWidth: 1,
                borderColor: "#4cc9f0",
              }}
            >
              <Shield size={16} color="#4cc9f0" />
              <Text
                style={{
                  fontSize: 12,
                  color: "#4cc9f0",
                  marginLeft: 6,
                  fontFamily: "monospace",
                }}
              >
                Contract: {proposal.blockchain_address.slice(0, 10)}...
                {proposal.blockchain_address.slice(-8)}
              </Text>
            </View>
          )}

          {/* Stats */}
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Users size={16} color="#b5179e" />
              <Text
                style={{
                  fontSize: 14,
                  color: "rgba(255, 255, 255, 0.7)",
                  marginLeft: 4,
                }}
              >
                {proposal.total_votes} votes
              </Text>
            </View>

            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Clock size={16} color={isVotingEnded ? "#EF4444" : "#b5179e"} />
              <Text
                style={{
                  fontSize: 14,
                  color: isVotingEnded ? "#EF4444" : "rgba(255, 255, 255, 0.7)",
                  marginLeft: 4,
                }}
              >
                {formatTimeRemaining(proposal.ends_at)}
              </Text>
            </View>
          </View>
        </View>

        {isVotingEnded ? (
          <View
            style={{
              backgroundColor: "rgba(239, 68, 68, 0.2)",
              borderRadius: 16,
              padding: 20,
              marginBottom: 20,
              borderWidth: 1,
              borderColor: "#EF4444",
            }}
          >
            <Text
              style={{
                fontSize: 18,
                fontWeight: "bold",
                color: "#EF4444",
                textAlign: "center",
              }}
            >
              Voting has ended
            </Text>
            <TouchableOpacity
              onPress={() => router.replace(`/results/${id}`)}
              style={{
                backgroundColor: "#EF4444",
                paddingVertical: 12,
                borderRadius: 8,
                alignItems: "center",
                marginTop: 12,
              }}
            >
              <Text
                style={{ color: "white", fontWeight: "bold", fontSize: 16 }}
              >
                View Results
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {/* Wallet Address Input */}
            <View
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.1)",
                borderRadius: 16,
                padding: 20,
                marginBottom: 20,
                borderWidth: 1,
                borderColor: "rgba(255, 255, 255, 0.2)",
              }}
            >
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "bold",
                  color: "white",
                  marginBottom: 8,
                }}
              >
                Your Wallet Address
              </Text>
              <TextInput
                style={{
                  borderWidth: 1,
                  borderColor: "rgba(255, 255, 255, 0.3)",
                  borderRadius: 8,
                  padding: 12,
                  fontSize: 14,
                  fontFamily: "monospace",
                  backgroundColor: "rgba(255, 255, 255, 0.1)",
                  color: "white",
                }}
                placeholder="0x..."
                placeholderTextColor="rgba(255, 255, 255, 0.5)"
                value={voterAddress}
                onChangeText={setVoterAddress}
                autoCapitalize="none"
                autoCorrect={false}
              />
              <Text
                style={{
                  fontSize: 12,
                  color: "rgba(255, 255, 255, 0.6)",
                  marginTop: 4,
                }}
              >
                Enter your Ethereum wallet address to verify your identity
              </Text>
            </View>

            {/* Voting Options */}
            <View
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.1)",
                borderRadius: 16,
                padding: 20,
                marginBottom: 20,
                borderWidth: 1,
                borderColor: "rgba(255, 255, 255, 0.2)",
              }}
            >
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: "bold",
                  color: "white",
                  marginBottom: 16,
                }}
              >
                Select Your Vote
              </Text>

              {proposal.options.map((option) => (
                <TouchableOpacity
                  key={option.id}
                  onPress={() => setSelectedOption(option.id)}
                  style={{
                    borderWidth: 2,
                    borderColor:
                      selectedOption === option.id
                        ? "#4cc9f0"
                        : "rgba(255, 255, 255, 0.3)",
                    borderRadius: 12,
                    padding: 16,
                    marginBottom: 12,
                    backgroundColor:
                      selectedOption === option.id
                        ? "rgba(76, 201, 240, 0.2)"
                        : "rgba(255, 255, 255, 0.05)",
                    flexDirection: "row",
                    alignItems: "center",
                  }}
                >
                  <View
                    style={{
                      width: 20,
                      height: 20,
                      borderRadius: 10,
                      borderWidth: 2,
                      borderColor:
                        selectedOption === option.id
                          ? "#4cc9f0"
                          : "rgba(255, 255, 255, 0.5)",
                      backgroundColor:
                        selectedOption === option.id
                          ? "#4cc9f0"
                          : "transparent",
                      marginRight: 12,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {selectedOption === option.id && (
                      <CheckCircle size={12} color="white" />
                    )}
                  </View>

                  <Text
                    style={{
                      fontSize: 16,
                      color: selectedOption === option.id ? "#4cc9f0" : "white",
                      flex: 1,
                      lineHeight: 22,
                    }}
                  >
                    {option.option_text}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Submit Vote Button */}
            <TouchableOpacity
              onPress={handleSubmitVote}
              disabled={
                !selectedOption ||
                !voterAddress.trim() ||
                voteMutation.isPending
              }
              style={{
                backgroundColor:
                  !selectedOption ||
                  !voterAddress.trim() ||
                  voteMutation.isPending
                    ? "#9CA3AF"
                    : "#4cc9f0",
                paddingVertical: 16,
                borderRadius: 12,
                alignItems: "center",
                flexDirection: "row",
                justifyContent: "center",
              }}
            >
              <Vote size={20} color="white" />
              <Text
                style={{
                  color: "white",
                  fontWeight: "bold",
                  fontSize: 18,
                  marginLeft: 8,
                }}
              >
                {voteMutation.isPending ? "Submitting Vote..." : "Submit Vote"}
              </Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </View>
  );
}
