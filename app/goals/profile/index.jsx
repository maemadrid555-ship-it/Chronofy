import { useState, useCallback } from "react";
import { View, Text, TouchableOpacity, Image, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { getAuth, signOut } from "firebase/auth";
import { getFirestore, doc, getDoc } from "firebase/firestore";
import { app } from "../../../firebaseConfig";
import { useFocusEffect } from "@react-navigation/native";

const db = getFirestore(app);
const auth = getAuth(app);

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const router = useRouter();
  const user = auth.currentUser;

  useFocusEffect(
    useCallback(() => {
      const fetchProfile = async () => {
        if (!user) return;
        const docRef = doc(db, "users", user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setProfile(docSnap.data());
        } else {
          setProfile(null);
        }
      };
      fetchProfile();
    }, [user])
  );

  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.replace("/auth/login"); // ✅ fixed route
    } catch (error) {
      console.log("Error logging out:", error);
    }
  };

  if (!profile) {
    return (
      <View style={styles.container}>
        <Text style={styles.emptyText}>
          No profile data yet. Let’s set it up! ⚽🏀
        </Text>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => router.push("/goals/profile/edit")}
        >
          <Text style={styles.editButtonText}>Create Profile</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        {profile.profileImage ? (
          <Image source={{ uri: profile.profileImage }} style={styles.image} />
        ) : (
          <View style={styles.avatarPlaceholder}>
            <Text style={styles.avatarText}>
              {profile.name?.[0].toUpperCase() || "U"}
            </Text>
          </View>
        )}
        <Text style={styles.name}>{profile.name}</Text>
        <Text style={styles.bio}>{profile.bio}</Text>
        <Text style={styles.sports}>
          Favorite Sports: {profile.favoriteSports?.join(", ") || "Not added"}
        </Text>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => router.push("/goals/profile/edit")}
        >
          <Text style={styles.editButtonText}>Edit Profile</Text>
        </TouchableOpacity>

        {/* Logout button */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FDF6F9", // soft pastel pink backdrop
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  card: {
    backgroundColor: "#fff",
    padding: 25,
    borderRadius: 20,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 3,
    width: "90%",
  },
  image: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 15,
    borderWidth: 3,
    borderColor: "#FFC1E3", // pastel accent
  },
  avatarPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 15,
    backgroundColor: "#FFC1E3",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    fontSize: 40,
    color: "#fff",
    fontWeight: "bold",
  },
  name: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 5,
  },
  bio: {
    fontSize: 16,
    color: "#666",
    marginBottom: 10,
    textAlign: "center",
  },
  sports: {
    fontSize: 16,
    fontWeight: "600",
    color: "#6B7280",
    marginBottom: 20,
  },
  emptyText: {
    fontSize: 16,
    color: "#666",
    marginBottom: 20,
    textAlign: "center",
  },
  editButton: {
    backgroundColor: "#FF4FA3", // bold girly-sporty accent
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 10,
    marginBottom: 12,
  },
  editButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  logoutButton: {
    backgroundColor: "#FF6B9C", // softer pink for logout
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 10,
  },
  logoutText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});
