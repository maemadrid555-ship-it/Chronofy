import { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable, Alert, Modal, TouchableOpacity, Animated, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { auth, db } from '../../firebaseConfig';
import { collection, query, where, onSnapshot, doc, deleteDoc } from 'firebase/firestore';
import { useRouter } from 'expo-router';
import { FontAwesome5 } from '@expo/vector-icons';

const preloadedPosts = [
  { id: 'pre1', title: 'Football: Champions League Highlights', content: 'Barcelona scores a stunning goal last night...', icon: 'football-ball', color: '#4CAF50', category: 'Football' },
  { id: 'pre2', title: 'Basketball: NBA Updates', content: 'LeBron leads Lakers to a comeback victory...', icon: 'basketball-ball', color: '#FF9800', category: 'Basketball' },
  { id: 'pre3', title: 'Tennis: Wimbledon Finals', content: 'A thrilling five-set match concluded with an upset...', icon: 'table-tennis', color: '#9C27B0', category: 'Tennis' },
  { id: 'pre4', title: 'Football: La Liga Updates', content: 'Real Madrid dominates in the latest match...', icon: 'football-ball', color: '#4CAF50', category: 'Football' },
  { id: 'pre5', title: 'Basketball: EuroLeague Highlights', content: 'Fenerbahce pulls off an amazing comeback...', icon: 'basketball-ball', color: '#FF9800', category: 'Basketball' },
  { id: 'pre6', title: 'Tennis: US Open Preview', content: 'Top players ready for the next showdown...', icon: 'table-tennis', color: '#9C27B0', category: 'Tennis' },
];

const PostCard = ({ item, isUserPost, likedPosts, toggleLike, menuVisibleId, setMenuVisibleId, handleDelete, router }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handleHeartPress = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 1.4, duration: 150, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1, duration: 150, useNativeDriver: true }),
    ]).start();
    toggleLike(item.id);
  };

  return (
    <View style={[styles.card, isUserPost && styles.userCard]}>
      <View style={styles.titleRow}>
        {item.icon && (
          <View style={[styles.iconBadge, { backgroundColor: isUserPost ? '#FF69B4' : item.color }]}>
            <FontAwesome5 name={item.icon} size={18} color="#fff" />
          </View>
        )}
        <Text style={styles.postTitle}>
          {item.title || (item.text ? 'Sports Update' : 'Untitled Post')}
        </Text>
        {isUserPost && (
          <Pressable onPress={() => setMenuVisibleId(item.id)} style={styles.menuButton}>
            <Text style={styles.menuText}>⋮</Text>
          </Pressable>
        )}
      </View>

      <Text style={styles.userInfo}>
        {isUserPost
          ? `${item.userName || 'You'} • ${item.createdAt ? item.createdAt.toDate().toLocaleDateString() : new Date().toLocaleDateString()}`
          : item.category}
      </Text>

      {item.text && <Text style={styles.postContent}>{item.text}</Text>}
      {!item.text && item.content && <Text style={styles.postContent}>{item.content}</Text>}

      {item.image && (
        <Image source={{ uri: item.image }} style={styles.postImage} resizeMode="cover" />
      )}

      {!isUserPost && (
        <Pressable onPress={handleHeartPress} style={styles.heartButton}>
          <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
            <FontAwesome5 name="heart" size={20} color={likedPosts[item.id] ? '#FF1493' : '#aaa'} />
          </Animated.View>
        </Pressable>
      )}

      {menuVisibleId === item.id && (
        <Modal transparent animationType="fade">
          <TouchableOpacity style={styles.modalOverlay} onPress={() => setMenuVisibleId(null)}>
            <View style={styles.menuModal}>
              <Pressable onPress={() => { router.push(`/goals/edit/${item.id}`); setMenuVisibleId(null); }}>
                <Text style={styles.menuOption}>Edit Post</Text>
              </Pressable>
              <Pressable onPress={() => handleDelete(item.id)}>
                <Text style={[styles.menuOption, { color: 'red' }]}>Delete Post</Text>
              </Pressable>
            </View>
          </TouchableOpacity>
        </Modal>
      )}
    </View>
  );
};

const Goals = () => {
  const [userPosts, setUserPosts] = useState([]);
  const [menuVisibleId, setMenuVisibleId] = useState(null);
  const [likedPosts, setLikedPosts] = useState({});
  const router = useRouter();

  useEffect(() => {
    if (!auth.currentUser) return;
    const q = query(collection(db, 'goals'), where('userId', '==', auth.currentUser.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setUserPosts(list);
    });
    return unsubscribe;
  }, []);

  const toggleLike = (id) => {
    setLikedPosts(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleDelete = (id) => {
    Alert.alert(
      'Delete Post',
      'Are you sure you want to delete this sports update?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const docRef = doc(db, 'goals', id);
              await deleteDoc(docRef);
            } catch (error) {
              console.log('Error deleting post:', error);
            }
          },
        },
      ]
    );
    setMenuVisibleId(null);
  };

  const combinedPosts = [...userPosts, ...preloadedPosts];

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Sports Feed </Text>
      <FlatList
        data={combinedPosts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <PostCard
            item={item}
            isUserPost={!preloadedPosts.find(p => p.id === item.id)}
            likedPosts={likedPosts}
            toggleLike={toggleLike}
            menuVisibleId={menuVisibleId}
            setMenuVisibleId={setMenuVisibleId}
            handleDelete={handleDelete}
            router={router}
          />
        )}
        ListEmptyComponent={<Text style={styles.emptyText}>No sports posts yet 💖 Add one!</Text>}
        contentContainerStyle={{ paddingBottom: 20 }}
      />
    </SafeAreaView>
  );
};

export default Goals;

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 30, backgroundColor: '#fdf2f8' },
  title: { fontSize: 26, textAlign: 'center', marginBottom: 20, fontWeight: 'bold', color: '#e91e63' },
  card: { backgroundColor: '#fff', marginHorizontal: 16, marginVertical: 8, padding: 16, borderRadius: 14, shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.15, shadowRadius: 5, elevation: 4 },
  userCard: { borderWidth: 2, borderColor: '#FF69B4', backgroundColor: '#ffe4f2' },
  titleRow: { flexDirection: 'row', alignItems: 'center' },
  iconBadge: { width: 32, height: 32, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  postTitle: { fontSize: 19, fontWeight: 'bold', flex: 1, color: '#880e4f' },
  userInfo: { fontSize: 13, color: '#777', marginTop: 2, fontStyle: 'italic' },
  postContent: { fontSize: 16, color: '#444', marginTop: 10, lineHeight: 22 },
  postImage: { width: '100%', height: 200, marginTop: 10, borderRadius: 8 },
  menuButton: { paddingHorizontal: 8, paddingVertical: 4 },
  menuText: { fontSize: 22, fontWeight: 'bold' },
  heartButton: { position: 'absolute', right: 16, bottom: 16 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.3)', justifyContent: 'center', alignItems: 'center' },
  menuModal: { backgroundColor: '#fff', borderRadius: 8, padding: 12, width: 140 },
  menuOption: { fontSize: 16, paddingVertical: 6 },
  emptyText: { textAlign: 'center', marginTop: 20, fontStyle: 'italic', color: '#e91e63' },
});
