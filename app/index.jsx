import { useEffect, useState } from "react";
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity, ImageBackground } from "react-native";
import { Link, router } from "expo-router";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebaseConfig";
import { Ionicons } from "@expo/vector-icons";

const Home = () => {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!user) {
        router.replace("/auth/login");
      } else {
        setLoading(false);
      }
    });
    return unsubscribe;
  }, []);

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#f78da7" />
      </View>
    );
  }

  return (
    <ImageBackground
      source={{ uri: "https://i.ibb.co/hcBFYHk/girly-sports-bg.jpg" }} // swap with any pastel sporty bg
      style={styles.bg}
      resizeMode="cover"
    >
      <View style={styles.overlay}>
        <Text style={styles.title}>Chronofy</Text>
        <Text style={styles.subtitle}>Stay updated with fresh sports buzz.</Text>

        <TouchableOpacity style={styles.card} onPress={() => router.push("/goals")}>
  <Ionicons name="add-circle-outline" size={26} color="#fff" />
  <Text style={styles.linkText}>View Sports News</Text>
</TouchableOpacity>

        <TouchableOpacity style={styles.cardAlt} onPress={() => router.push("/goals/create")}>
  <Ionicons name="add-circle-outline" size={26} color="#fff" />
  <Text style={styles.linkText}>Add Post</Text>
</TouchableOpacity>
      </View>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  bg: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  overlay: {
    flex: 1,
    width: "100%",
    backgroundColor: "rgba(255,255,255,0.75)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#f78da7", // soft pink
    marginBottom: 10,
    textTransform: "uppercase",
    letterSpacing: 1.5,
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
    marginBottom: 40,
    fontStyle: "italic",
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f78da7", // pastel pink
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 20,
    marginVertical: 12,
    width: "80%",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  cardAlt: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#a29bfe", // soft lavender
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 20,
    marginVertical: 12,
    width: "80%",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  linkText: {
    marginLeft: 10,
    fontSize: 18,
    color: "#fff",
    fontWeight: "600",
  },
});

export default Home;
