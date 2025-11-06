
import React, {useEffect, useState} from 'react';
import {View, Text, FlatList, TouchableOpacity, StyleSheet, Alert, TextInput, Image} from 'react-native';
import api from '../api/api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/Ionicons';
import DropDownPicker from 'react-native-dropdown-picker';
import FastImage from 'react-native-fast-image';
import dayjs from 'dayjs';
import { formatLocal } from '../utils/dates';


export default function HomeScreen({navigation, user, setUser}) {
  const [posts, setPosts] = useState([]);
  const [query, setQuery] = useState('');
  const [sortOpen, setSortOpen] = useState(false);
  const [sortValue, setSortValue] = useState(null);
  const [sortItems, setSortItems] = useState([
    {label: 'Title A-Z', value: 'title_asc'},
    {label: 'Title Z-A', value: 'title_desc'},
  ]);
  const [likedPosts, setLikedPosts] = useState(new Set());
  const ASYNC_LIKES_KEY = `likedPosts:${user?.id ?? 'anon'}`;

  const load = async () => {
    try {
      const res = await api.getPosts(); 
      const all = res.data || [];
      const now = new Date();

      const visible = all.filter(p => {
        if (p.status === 'published') return true;
        if (p.status === 'scheduled') {
          const sched = p.publishAt ? new Date(p.publishAt) : (p.scheduledAt ? new Date(p.scheduledAt) : null);
          return sched ? sched <= now : false;
        }
        return true;
      });

    
      visible.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

      setPosts(visible);
      inferLikesFromPosts(visible);
    } catch (err) {
      console.error('load posts error', err);
    }
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', load);
    load();
    return unsubscribe;
  }, [navigation]);

  const inferLikesFromPosts = async (loadedPosts = []) => {
    const liked = new Set();
    loadedPosts.forEach(p => {
      if (Array.isArray(p.likedBy) && p.likedBy.map(String).includes(String(user?.id))) {
        liked.add(String(p.id));
      }
    });
    setLikedPosts(liked);
    try { await AsyncStorage.setItem(ASYNC_LIKES_KEY, JSON.stringify(Array.from(liked))); } catch (e) { /* ignore */ }
  };

  const handleLike = async (post) => {
    if (!user) { Alert.alert('Please login'); return; }
    if (String(post.authorId) === String(user.id)) { Alert.alert('Info','You cannot like your own post'); return; }
    try {
      const res = await api.toggleLike(post.id, user.id);
      const updated = res.data;
      setPosts(prev => prev.map(p => (p.id === post.id ? updated : p)));
      const isLiked = updated.likedBy?.map(String).includes(String(user.id));
      const newSet = new Set(likedPosts);
      if (isLiked) newSet.add(String(post.id)); else newSet.delete(String(post.id));
      setLikedPosts(newSet);
      await AsyncStorage.setItem(ASYNC_LIKES_KEY, JSON.stringify(Array.from(newSet)));
    } catch (err) {
      console.error('Like toggle failed', err);
      Alert.alert('Error','Could not update like.');
    }
  };

  const confirmLogout = () => {
    Alert.alert('Confirm logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: async () => { await AsyncStorage.removeItem('user'); setUser(null); navigation.replace('Login'); } }
    ]);
  };


  const displayTimeText = (item) => {
  if (!item) return '—';
  if (item.status === 'scheduled') {
    return item.publishAt ? formatLocal(item.publishAt) : (item.createdAt ? formatLocal(item.createdAt) : '—');
  }
 
  if (item.publishedAt) return formatLocal(item.publishedAt);
  if (item.publishAt) return formatLocal(item.publishAt);
  return item.createdAt ? formatLocal(item.createdAt) : '—';
};


  let filtered = posts.filter(p => p.title?.toLowerCase().includes(query.toLowerCase()));
  if (sortValue === 'title_asc') filtered.sort((a,b)=> a.title.localeCompare(b.title));
  if (sortValue === 'title_desc') filtered.sort((a,b)=> b.title.localeCompare(a.title));

  const renderItem = ({item}) => {
    const liked = likedPosts.has(String(item.id));
    return (
      <TouchableOpacity style={styles.card} onPress={()=>navigation.navigate('PostDetails', {postId: item.id})}>
        {item.image ? (
          <View style={styles.imgBox}><FastImage source={{uri: item.image}} style={styles.img} resizeMode={FastImage.resizeMode.contain} /></View>
        ) : null}

        <View style={styles.rowBetween}>
          <Text style={styles.title}>{item.title}</Text>
          <TouchableOpacity onPress={()=>handleLike(item)}>
            <View style={styles.row}>
              <Icon name={liked ? 'heart' : 'heart-outline'} size={20} color={liked ? 'red' : undefined} />
              <Text style={styles.likeText}>{item.likes || 0}</Text>
            </View>
          </TouchableOpacity>
        </View>

        <Text numberOfLines={2} style={{marginTop:6}}>{item.content}</Text>
        <Text style={styles.meta}>By {item.authorName} • {displayTimeText(item)}</Text>

      </TouchableOpacity>
    );
  };

  return (
    <View style={{flex:1}}>
      <View style={{backgroundColor:'white'}}>
        <View style={styles.header}>
          <Text style={{fontSize:18}}>Welcome, {user?.name}</Text>
          <TouchableOpacity onPress={confirmLogout}><Image source={{uri:'https://cdn-icons-png.flaticon.com/512/4400/4400828.png'}} style={{width:30,height:30}} /></TouchableOpacity>
        </View>

        <View style={{padding:12}}>
          <TextInput placeholder='Search by title...' style={styles.search} value={query} onChangeText={setQuery} />
          <DropDownPicker open={sortOpen} value={sortValue} items={sortItems} setOpen={setSortOpen} setValue={setSortValue} setItems={setSortItems} placeholder={'Sort posts'} containerStyle={{marginTop:8}} />
        </View>
      </View>

      <FlatList data={filtered} keyExtractor={p=>String(p.id)} renderItem={renderItem} contentContainerStyle={{padding:12}} />

      <TouchableOpacity style={styles.fab} onPress={()=>navigation.navigate('CreatePost')}><Text style={{color:'white', fontSize:20}}>+</Text></TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card:{ backgroundColor:'white', padding:12, borderRadius:8, marginBottom:12, elevation:2 },
  row:{ flexDirection:'row', alignItems:'center' },
  rowBetween:{ flexDirection:'row', justifyContent:'space-between', alignItems:'center', marginTop:8 },
  title:{ fontSize:16, fontWeight:'700', marginTop:8 },
  meta:{ color:'gray', marginTop:8, fontSize:12 },
  imgBox:{ width:'100%', height:180, borderRadius:8, overflow:'hidden', backgroundColor:'whitesmoke' },
  img:{ width:'100%', height:'100%' },
  fab:{ position:'absolute', right:16, bottom:16, backgroundColor:'dodgerblue', width:56, height:56, borderRadius:28, alignItems:'center', justifyContent:'center', elevation:5 },
  search:{ borderWidth:1, borderColor:'lightgray', padding:10, borderRadius:8, backgroundColor:'white' },
  header:{ flexDirection:'row', justifyContent:'space-between', padding:12, alignItems:'center' },
  likeText:{ marginLeft:6 }
});
