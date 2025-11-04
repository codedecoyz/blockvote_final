import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Animated,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { Vote, Clock, Users, Shield, ArrowLeft } from "lucide-react-native";
import { supabase } from "../utils/supabase";

export default function Proposals() {
  const insets = useSafeAreaInsets();
  const [refreshing, setRefreshing] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["proposals"],
    queryFn: async () => {
      try {
        console.log('📱 Fetching proposals from Supabase...');
        console.log('🔗 Using Supabase URL:', supabase.supabaseUrl);
        
        const { data: proposals, error: supabaseError } = await supabase
          .from('proposals')
          .select(`
            *,
            voting_options (*)
          `)
          .eq('is_active', true)
          .order('created_at', { ascending: false });

        if (supabaseError) {
          console.error('❌ Supabase query error:');
          console.error('  - Code:', supabaseError.code);
          console.error('  - Message:', supabaseError.message);
          console.error('  - Details:', supabaseError.details);
          console.error('  - Hint:', supabaseError.hint);
          throw new Error(`Failed to fetch proposals: ${supabaseError.message}`);
        }

        console.log(`✅ Successfully fetched ${proposals?.length || 0} proposals from Supabase`);
        if (proposals && proposals.length > 0) {
          console.log('📋 Proposal titles:', proposals.map(p => p.title));
        }
        return proposals || [];
      } catch (err) {
        console.error('💥 Query function error:');
        console.error('  - Name:', err.name);
        console.error('  - Message:', err.message);
        console.error('  - Stack:', err.stack);
        
        // Check if it's a network error and provide mock data for development
        if (err.message.includes('Network request failed') || err.message.includes('TypeError: fetch failed')) {
          console.log('🎜️ Network error detected - using mock data for development');
          const mockProposals = [
            {
              id: 'mock-1',
              title: 'Favorite Programming Language',
              description: 'Vote for your favorite programming language for our next project. This will help us decide which technology stack to use.',
              total_votes: 15,
              ends_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days from now
              blockchain_address: '0x742d35Cc6764C0532C39cdc84d6b3D3d74b3f7a7',
              is_active: true,
              created_at: new Date().toISOString(),
              voting_options: [
                {
                  id: 'opt-1',
                  option_text: 'JavaScript',
                  vote_count: 5,
                  proposal_id: 'mock-1'
                },
                {
                  id: 'opt-2',
                  option_text: 'Python',
                  vote_count: 4,
                  proposal_id: 'mock-1'
                },
                {
                  id: 'opt-3',
                  option_text: 'TypeScript',
                  vote_count: 3,
                  proposal_id: 'mock-1'
                },
                {
                  id: 'opt-4',
                  option_text: 'Rust',
                  vote_count: 2,
                  proposal_id: 'mock-1'
                },
                {
                  id: 'opt-5',
                  option_text: 'Go',
                  vote_count: 1,
                  proposal_id: 'mock-1'
                }
              ]
            },
            {
              id: 'mock-2',
              title: 'Best Mobile Framework',
              description: 'Which mobile framework should we use for cross-platform development?',
              total_votes: 8,
              ends_at: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days from now
              blockchain_address: '0x123d35Cc6764C0532C39cdc84d6b3D3d74b3f456',
              is_active: true,
              created_at: new Date().toISOString(),
              voting_options: [
                {
                  id: 'opt-6',
                  option_text: 'React Native',
                  vote_count: 4,
                  proposal_id: 'mock-2'
                },
                {
                  id: 'opt-7',
                  option_text: 'Flutter',
                  vote_count: 3,
                  proposal_id: 'mock-2'
                },
                {
                  id: 'opt-8',
                  option_text: 'Xamarin',
                  vote_count: 1,
                  proposal_id: 'mock-2'
                }
              ]
            }
          ];
          console.log('🎆 Returning mock proposals for development:', mockProposals.length);
          return mockProposals;
        }
        
        throw err;
      }
    },
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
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

  const handleVotePress = (proposalId) => {
    router.push(`/proposal/${proposalId}`);
  };

  const handleResultsPress = (proposalId) => {
    router.push(`/results/${proposalId}`);
  };

  const handleBackPress = () => {
    router.back();
  };

  if (error) {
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
          Failed to load proposals
        </Text>
        <TouchableOpacity
          onPress={onRefresh}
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

  return (
    <Animated.View
      style={{
        flex: 1,
        backgroundColor: "#560bad",
        paddingTop: insets.top,
        opacity: fadeAnim,
        transform: [{ translateY: slideAnim }],
      }}
    >
      <StatusBar style="light" />

      {/* Header */}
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
          <Shield size={24} color="#4cc9f0" />
          <Text
            style={{
              fontSize: 24,
              fontWeight: "bold",
              color: "white",
              marginLeft: 8,
            }}
          >
            Active Proposals
          </Text>
        </View>
        <Text
          style={{
            fontSize: 16,
            color: "rgba(255, 255, 255, 0.8)",
            marginLeft: 48,
          }}
        >
          Choose a proposal to vote on
        </Text>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          padding: 20,
          paddingBottom: insets.bottom + 20,
        }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {isLoading ? (
          <View style={{ alignItems: "center", marginTop: 40 }}>
            <Text style={{ fontSize: 16, color: "rgba(255, 255, 255, 0.7)" }}>
              Loading proposals...
            </Text>
          </View>
        ) : !data || data.length === 0 ? (
          <View style={{ alignItems: "center", marginTop: 40 }}>
            <Vote size={48} color="#b5179e" />
            <Text
              style={{
                fontSize: 18,
                color: "rgba(255, 255, 255, 0.8)",
                textAlign: "center",
                marginTop: 16,
              }}
            >
              No active proposals at the moment
            </Text>
          </View>
        ) : (
          data.map((proposal, index) => (
            <Animated.View
              key={proposal.id}
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.1)",
                borderRadius: 16,
                padding: 20,
                marginBottom: 16,
                borderWidth: 1,
                borderColor: "rgba(255, 255, 255, 0.2)",
                transform: [
                  {
                    translateY: slideAnim.interpolate({
                      inputRange: [0, 30],
                      outputRange: [0, 30 + index * 10],
                    }),
                  },
                ],
              }}
            >
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: "bold",
                  color: "white",
                  marginBottom: 8,
                }}
              >
                {proposal.title}
              </Text>

              <Text
                style={{
                  fontSize: 14,
                  color: "rgba(255, 255, 255, 0.8)",
                  lineHeight: 20,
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
                    {proposal.blockchain_address.slice(0, 10)}...
                    {proposal.blockchain_address.slice(-8)}
                  </Text>
                </View>
              )}

              {/* Stats */}
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  marginBottom: 16,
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
                  <Clock size={16} color="#b5179e" />
                  <Text
                    style={{
                      fontSize: 14,
                      color: "rgba(255, 255, 255, 0.7)",
                      marginLeft: 4,
                    }}
                  >
                    {formatTimeRemaining(proposal.ends_at)}
                  </Text>
                </View>
              </View>

              {/* Action buttons */}
              <View style={{ flexDirection: "row", gap: 12 }}>
                <TouchableOpacity
                  onPress={() => handleVotePress(proposal.id)}
                  style={{
                    flex: 1,
                    backgroundColor: "#4cc9f0",
                    paddingVertical: 12,
                    borderRadius: 8,
                    alignItems: "center",
                  }}
                  activeOpacity={0.8}
                >
                  <Text
                    style={{
                      color: "white",
                      fontWeight: "bold",
                      fontSize: 16,
                    }}
                  >
                    Vote
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => handleResultsPress(proposal.id)}
                  style={{
                    flex: 1,
                    backgroundColor: "transparent",
                    paddingVertical: 12,
                    borderRadius: 8,
                    alignItems: "center",
                    borderWidth: 1,
                    borderColor: "#b5179e",
                  }}
                  activeOpacity={0.8}
                >
                  <Text
                    style={{
                      color: "#b5179e",
                      fontWeight: "bold",
                      fontSize: 16,
                    }}
                  >
                    Results
                  </Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          ))
        )}
      </ScrollView>
    </Animated.View>
  );
}
