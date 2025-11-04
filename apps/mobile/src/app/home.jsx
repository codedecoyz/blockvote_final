import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  Dimensions,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router, useFocusEffect } from "expo-router";
import {
  Vote,
  Shield,
  Users,
  BarChart3,
  ArrowRight,
  Sparkles,
} from "lucide-react-native";

const { width, height } = Dimensions.get("window");

export default function Home() {
  const insets = useSafeAreaInsets();

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  const startAnimations = () => {
    // Reset animation values first
    fadeAnim.setValue(0);
    slideAnim.setValue(50);
    scaleAnim.setValue(0.8);

    // Start entrance animations
    Animated.sequence([
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  };

  // Reset animations when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      startAnimations();
    }, []),
  );

  useEffect(() => {
    // Continuous rotation animation for the shield
    Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 20000,
        useNativeDriver: true,
      }),
    ).start();

    // Pulse animation for the main button
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, []);

  const handleGetStarted = () => {
    router.push("/proposals");
  };

  const rotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: "#560bad",
        paddingTop: insets.top,
      }}
    >
      <StatusBar style="light" />

      {/* Animated Background Gradient Effect */}
      <View
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "#560bad",
        }}
      >
        <View
          style={{
            position: "absolute",
            top: height * 0.1,
            right: -50,
            width: 200,
            height: 200,
            borderRadius: 100,
            backgroundColor: "#7209b7",
            opacity: 0.3,
          }}
        />
        <View
          style={{
            position: "absolute",
            top: height * 0.4,
            left: -30,
            width: 150,
            height: 150,
            borderRadius: 75,
            backgroundColor: "#b5179e",
            opacity: 0.2,
          }}
        />
        <View
          style={{
            position: "absolute",
            bottom: height * 0.2,
            right: 20,
            width: 100,
            height: 100,
            borderRadius: 50,
            backgroundColor: "#4cc9f0",
            opacity: 0.4,
          }}
        />
      </View>

      <Animated.View
        style={{
          flex: 1,
          padding: 24,
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        }}
      >
        {/* Header Section */}
        <Animated.View
          style={{
            alignItems: "center",
            marginTop: 60,
            transform: [{ scale: scaleAnim }],
          }}
        >
          <Animated.View
            style={{
              marginBottom: 20,
              transform: [{ rotate }],
            }}
          >
            <View
              style={{
                width: 120,
                height: 120,
                borderRadius: 60,
                backgroundColor: "rgba(255, 255, 255, 0.1)",
                alignItems: "center",
                justifyContent: "center",
                borderWidth: 2,
                borderColor: "#4cc9f0",
              }}
            >
              <Shield size={60} color="#4cc9f0" />
            </View>
          </Animated.View>

          <Text
            style={{
              fontSize: 32,
              fontWeight: "bold",
              color: "white",
              textAlign: "center",
              marginBottom: 8,
            }}
          >
            BlockVote
          </Text>

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 16,
            }}
          >
            <Sparkles size={16} color="#4cc9f0" />
            <Text
              style={{
                fontSize: 16,
                color: "#4cc9f0",
                marginLeft: 6,
                fontWeight: "600",
              }}
            >
              Secure • Transparent • Decentralized
            </Text>
            <Sparkles size={16} color="#4cc9f0" />
          </View>

          <Text
            style={{
              fontSize: 18,
              color: "rgba(255, 255, 255, 0.9)",
              textAlign: "center",
              lineHeight: 26,
              marginBottom: 40,
            }}
          >
            The future of democratic voting powered by blockchain technology
          </Text>
        </Animated.View>

        {/* Features Section */}
        <View
          style={{
            flex: 1,
            justifyContent: "center",
          }}
        >
          <View
            style={{
              backgroundColor: "rgba(255, 255, 255, 0.1)",
              borderRadius: 20,
              padding: 24,
              marginBottom: 30,
              borderWidth: 1,
              borderColor: "rgba(255, 255, 255, 0.2)",
            }}
          >
            <Text
              style={{
                fontSize: 20,
                fontWeight: "bold",
                color: "white",
                marginBottom: 20,
                textAlign: "center",
              }}
            >
              Why Choose BlockVote?
            </Text>

            <View style={{ marginBottom: 16 }}>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  marginBottom: 12,
                }}
              >
                <View
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 20,
                    backgroundColor: "#7209b7",
                    alignItems: "center",
                    justifyContent: "center",
                    marginRight: 16,
                  }}
                >
                  <Shield size={20} color="white" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontSize: 16,
                      fontWeight: "bold",
                      color: "white",
                      marginBottom: 2,
                    }}
                  >
                    Unbreakable Security
                  </Text>
                  <Text
                    style={{
                      fontSize: 14,
                      color: "rgba(255, 255, 255, 0.7)",
                    }}
                  >
                    Every vote is cryptographically secured
                  </Text>
                </View>
              </View>

              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  marginBottom: 12,
                }}
              >
                <View
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 20,
                    backgroundColor: "#b5179e",
                    alignItems: "center",
                    justifyContent: "center",
                    marginRight: 16,
                  }}
                >
                  <Users size={20} color="white" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontSize: 16,
                      fontWeight: "bold",
                      color: "white",
                      marginBottom: 2,
                    }}
                  >
                    Complete Transparency
                  </Text>
                  <Text
                    style={{
                      fontSize: 14,
                      color: "rgba(255, 255, 255, 0.7)",
                    }}
                  >
                    All votes are publicly verifiable
                  </Text>
                </View>
              </View>

              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                }}
              >
                <View
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 20,
                    backgroundColor: "#4cc9f0",
                    alignItems: "center",
                    justifyContent: "center",
                    marginRight: 16,
                  }}
                >
                  <BarChart3 size={20} color="white" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontSize: 16,
                      fontWeight: "bold",
                      color: "white",
                      marginBottom: 2,
                    }}
                  >
                    Real-time Results
                  </Text>
                  <Text
                    style={{
                      fontSize: 14,
                      color: "rgba(255, 255, 255, 0.7)",
                    }}
                  >
                    Live updates as votes are cast
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Call to Action */}
        <View style={{ paddingBottom: insets.bottom }}>
          <Animated.View
            style={{
              transform: [{ scale: pulseAnim }],
            }}
          >
            <TouchableOpacity
              onPress={handleGetStarted}
              style={{
                backgroundColor: "#4cc9f0",
                paddingVertical: 18,
                paddingHorizontal: 32,
                borderRadius: 16,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 16,
                shadowColor: "#4cc9f0",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
                elevation: 8,
              }}
              activeOpacity={0.8}
            >
              <Vote size={24} color="white" />
              <Text
                style={{
                  fontSize: 20,
                  fontWeight: "bold",
                  color: "white",
                  marginLeft: 12,
                  marginRight: 8,
                }}
              >
                Start Voting
              </Text>
              <ArrowRight size={20} color="white" />
            </TouchableOpacity>
          </Animated.View>

          <Text
            style={{
              fontSize: 14,
              color: "rgba(255, 255, 255, 0.6)",
              textAlign: "center",
              marginTop: 8,
            }}
          >
            Secure blockchain voting made simple
          </Text>
        </View>
      </Animated.View>
    </View>
  );
}
