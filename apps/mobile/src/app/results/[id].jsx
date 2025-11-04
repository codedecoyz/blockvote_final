import React from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery } from "@tanstack/react-query";
import { useLocalSearchParams, router } from "expo-router";
import {
  BarChart,
  Shield,
  Clock,
  Users,
  TrendingUp,
  ExternalLink,
  ArrowLeft,
} from "lucide-react-native";
import { supabase } from "../../utils/supabase";

export default function VotingResults() {
  const { id } = useLocalSearchParams();
  const insets = useSafeAreaInsets();

  // Fetch voting results
  const {
    data: proposal,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["voting-results", id],
    queryFn: async () => {
      console.log(`📋 Fetching results for proposal ${id} from Supabase...`);
      
      const { data: proposalData, error: supabaseError } = await supabase
        .from('proposals')
        .select(`
          *,
          voting_options (*)
        `)
        .eq('id', id)
        .single();

      if (supabaseError) {
        console.error('❌ Supabase error fetching results:', supabaseError);
        throw new Error(`Failed to fetch results: ${supabaseError.message}`);
      }

      if (!proposalData) {
        throw new Error('Proposal not found');
      }

      // Calculate vote percentages
      const totalVotes = proposalData.total_votes || 0;
      const optionsWithPercentages = proposalData.voting_options.map(option => ({
        ...option,
        percentage: totalVotes > 0 ? Math.round((option.vote_count / totalVotes) * 100) : 0
      }));

      // Transform data to match expected format
      const transformedProposal = {
        ...proposalData,
        options: optionsWithPercentages
      };

      console.log(`✅ Fetched results: ${transformedProposal.title}`);
      console.log(`📈 Total votes: ${totalVotes}`);
      console.log(`🗳️ Options:`, optionsWithPercentages.map(o => `${o.option_text}: ${o.vote_count} (${o.percentage}%)`));
      
      return transformedProposal;
    },
    refetchInterval: 30000, // Refresh every 30 seconds
  });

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

  const getWinningOption = () => {
    if (!proposal?.options || proposal.options.length === 0) return null;
    return proposal.options.reduce((prev, current) =>
      prev.vote_count > current.vote_count ? prev : current,
    );
  };

  const handleViewOnBlockchain = () => {
    // In a real app, this would open a blockchain explorer
    alert(`View on blockchain explorer:\n${proposal.blockchain_address}`);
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
          Loading results...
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
        <Text
          style={{
            fontSize: 18,
            color: "#4cc9f0",
            textAlign: "center",
            marginBottom: 20,
          }}
        >
          Failed to load results
        </Text>
        <TouchableOpacity
          onPress={() => refetch()}
          style={{
            backgroundColor: "#4cc9f0",
            paddingHorizontal: 20,
            paddingVertical: 12,
            borderRadius: 8,
          }}
        >
          <Text style={{ color: "white", fontWeight: "bold" }}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const isVotingEnded = new Date(proposal.ends_at) <= new Date();
  const winningOption = getWinningOption();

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
          <BarChart size={24} color="#4cc9f0" />
          <Text
            style={{
              fontSize: 24,
              fontWeight: "bold",
              color: "white",
              marginLeft: 8,
            }}
          >
            Voting Results
          </Text>
        </View>
        <Text
          style={{
            fontSize: 16,
            color: "rgba(255, 255, 255, 0.8)",
            marginLeft: 48,
          }}
        >
          Live blockchain results
        </Text>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          padding: 20,
          paddingBottom: insets.bottom + 20,
        }}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={refetch} />
        }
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
            <TouchableOpacity
              onPress={handleViewOnBlockchain}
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
                  flex: 1,
                }}
              >
                Contract: {proposal.blockchain_address.slice(0, 10)}...
                {proposal.blockchain_address.slice(-8)}
              </Text>
              <ExternalLink size={14} color="#4cc9f0" />
            </TouchableOpacity>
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
                {proposal.total_votes} total votes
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

        {/* Winner Banner */}
        {isVotingEnded && winningOption && (
          <View
            style={{
              backgroundColor: "rgba(34, 197, 94, 0.2)",
              borderRadius: 16,
              padding: 20,
              marginBottom: 20,
              borderWidth: 2,
              borderColor: "#22C55E",
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginBottom: 8,
              }}
            >
              <TrendingUp size={20} color="#22C55E" />
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: "bold",
                  color: "#22C55E",
                  marginLeft: 8,
                }}
              >
                Winning Option
              </Text>
            </View>
            <Text
              style={{
                fontSize: 16,
                color: "#22C55E",
                lineHeight: 22,
              }}
            >
              {winningOption.option_text}
            </Text>
            <Text
              style={{
                fontSize: 14,
                color: "#22C55E",
                marginTop: 4,
                fontWeight: "bold",
              }}
            >
              {winningOption.vote_count} votes ({winningOption.percentage}%)
            </Text>
          </View>
        )}

        {/* Voting Results */}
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
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 16,
            }}
          >
            <BarChart size={20} color="white" />
            <Text
              style={{
                fontSize: 18,
                fontWeight: "bold",
                color: "white",
                marginLeft: 8,
              }}
            >
              Vote Breakdown
            </Text>
          </View>

          {proposal.options.map((option, index) => {
            const isWinner =
              winningOption && option.id === winningOption.id && isVotingEnded;
            const percentage = option.percentage || 0;

            return (
              <View key={option.id} style={{ marginBottom: 16 }}>
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 8,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 16,
                      color: isWinner ? "#22C55E" : "white",
                      fontWeight: isWinner ? "bold" : "normal",
                      flex: 1,
                      lineHeight: 22,
                    }}
                  >
                    {option.option_text}
                  </Text>
                  <Text
                    style={{
                      fontSize: 14,
                      color: isWinner ? "#22C55E" : "rgba(255, 255, 255, 0.7)",
                      fontWeight: "bold",
                      marginLeft: 8,
                    }}
                  >
                    {option.vote_count} ({percentage}%)
                  </Text>
                </View>

                {/* Progress bar */}
                <View
                  style={{
                    height: 8,
                    backgroundColor: "rgba(255, 255, 255, 0.1)",
                    borderRadius: 4,
                    overflow: "hidden",
                  }}
                >
                  <View
                    style={{
                      height: "100%",
                      width: `${percentage}%`,
                      backgroundColor: isWinner ? "#22C55E" : "#4cc9f0",
                      borderRadius: 4,
                    }}
                  />
                </View>
              </View>
            );
          })}
        </View>

        {/* Action Buttons */}
        <View style={{ flexDirection: "row", gap: 12 }}>
          {!isVotingEnded && (
            <TouchableOpacity
              onPress={() => router.push(`/proposal/${id}`)}
              style={{
                flex: 1,
                backgroundColor: "#4cc9f0",
                paddingVertical: 12,
                borderRadius: 8,
                alignItems: "center",
              }}
            >
              <Text
                style={{
                  color: "white",
                  fontWeight: "bold",
                  fontSize: 16,
                }}
              >
                Cast Your Vote
              </Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            onPress={() => router.back()}
            style={{
              flex: isVotingEnded ? 1 : 1,
              backgroundColor: "rgba(255, 255, 255, 0.1)",
              paddingVertical: 12,
              borderRadius: 8,
              alignItems: "center",
              borderWidth: 1,
              borderColor: "rgba(255, 255, 255, 0.3)",
            }}
          >
            <Text
              style={{
                color: "white",
                fontWeight: "bold",
                fontSize: 16,
              }}
            >
              Back to Proposals
            </Text>
          </TouchableOpacity>
        </View>

        {/* Blockchain Transparency Note */}
        <View
          style={{
            backgroundColor: "rgba(255, 255, 255, 0.05)",
            borderRadius: 12,
            padding: 16,
            marginTop: 20,
            borderWidth: 1,
            borderColor: "rgba(255, 255, 255, 0.1)",
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 8,
            }}
          >
            <Shield size={16} color="rgba(255, 255, 255, 0.6)" />
            <Text
              style={{
                fontSize: 14,
                fontWeight: "bold",
                color: "rgba(255, 255, 255, 0.8)",
                marginLeft: 6,
              }}
            >
              Blockchain Transparency
            </Text>
          </View>
          <Text
            style={{
              fontSize: 12,
              color: "rgba(255, 255, 255, 0.6)",
              lineHeight: 18,
            }}
          >
            All votes are recorded on the blockchain for complete transparency
            and immutability. Results are updated in real-time and cannot be
            tampered with.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
