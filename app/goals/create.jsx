import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  SafeAreaView,
  Image,
  Keyboard,
  Alert,
  ScrollView,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { addDoc, collection, doc, getDoc, serverTimestamp } from "firebase/firestore";
import { useRouter } from "expo-router";
import { auth, db } from "../../firebaseConfig";
import { useGoals } from "../../hooks/useGoals";
import { Ionicons } from "@expo/vector-icons";

const CreatePost = () => {
  const [postText, setPostText] = useState("");
  const [image, setImage] = useState(null);
  const { createGoal } = useGoals();
  const router = useRouter();

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });
    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const handleSubmit = async () => {
    if (!postText.trim() && !image) {
      Alert.alert("Missing Content", "Please add text or an image before posting.");
      return;
    }

    try {
      await createGoal({
        title: postText,
        progress: 0,
        userId: auth.currentUser.uid,
        createdAt: new Date(),
        image: image || null,
      });

      const userRef = doc(db, "users", auth.currentUser.uid);
      const userSnap = await getDoc(userRef);

      let profileData = {};
      if (userSnap.exists()) {
        profileData = userSnap.data();
      }

      await addDoc(collection(db, "posts"), {
        userId: auth.currentUser.uid,
        userName: profileData.name || "Anonymous",
        profileImage: profileData.profileImage || null,
        bio: profileData.bio || "",
        text: postText,
        image: image || null,
        createdAt: serverTimestamp(),
      });

      setPostText("");
      setImage(null);
      Keyboard.dismiss();
      router.push("/goals");
    } catch (error) {
      console.error("Error creating post:", error);
      Alert.alert("Error", "Something went wrong while creating your post.");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        <Text style={styles.title}>Add you post</Text>
        <Text style={styles.subtitle}>
          Share your thoughts or drop the latest sports buzz!
        </Text>

        <View style={styles.userRow}>
          {auth.currentUser?.photoURL ? (
            <Image
              source={{ uri: auth.currentUser.photoURL }}
              style={styles.avatar}
            />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={{ color: "#fff", fontWeight: "bold" }}>
                {auth.currentUser?.email?.[0].toUpperCase() || "U"}
              </Text>
            </View>
          )}
          <Text style={styles.userText}>
            {auth.currentUser?.email || "Unknown User"}
          </Text>
        </View>

        <TextInput
          style={styles.input}
          placeholder="What's on your mind? 🏀⚽🎾"
          value={postText}
          onChangeText={setPostText}
          multiline
        />

        {image && (
          <Image
            source={{ uri: image }}
            style={styles.previewImage}
            resizeMode="cover"
          />
        )}

        <Pressable onPress={pickImage} style={styles.secondaryButton}>
          <Ionicons name="image-outline" size={20} color="#fff" />
          <Text style={styles.buttonText}>Pick an Image</Text>
        </Pressable>

        <Pressable onPress={handleSubmit} style={styles.primaryButton}>
          <Ionicons name="send-outline" size={20} color="#fff" />
          <Text style={styles.buttonText}>Share Post</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
};

export default CreatePost;

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#fff" },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 6,
    textAlign: "center",
    color: "#f78da7", // girly pink
    textTransform: "uppercase",
    letterSpacing: 1.2,
    marginTop: 50,
  },
  subtitle: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    marginBottom: 20,
    fontStyle: "italic",
  },
  userRow: { flexDirection: "row", alignItems: "center", marginBottom: 15 },
  avatar: { width: 40, height: 40, borderRadius: 20, marginRight: 10 },
  avatarPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#a29bfe", // lavender
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  userText: { fontSize: 15, fontWeight: "600", color: "#333" },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 12,
    padding: 12,
    marginBottom: 15,
    minHeight: 100,
    textAlignVertical: "top",
    fontSize: 16,
    backgroundColor: "#fefefe",
  },
  previewImage: {
    width: "100%",
    height: 200,
    borderRadius: 12,
    marginBottom: 15,
  },
  primaryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f78da7", // pink
    paddingVertical: 14,
    borderRadius: 20,
    marginVertical: 8,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  secondaryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#a29bfe", // lavender
    paddingVertical: 14,
    borderRadius: 20,
    marginVertical: 8,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "600", marginLeft: 6 },
});
