
import React, {useEffect, useState, useCallback} from 'react';
import {View, Text, ScrollView, TouchableOpacity, Alert} from 'react-native';
import api from '../api/api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/Ionicons';
import FastImage from 'react-native-fast-image';
import dayjs from 'dayjs';
import { formatLocal } from '../utils/dates';


export default function PostDetailsScreen({route, navigation}) {
  const {postId} = route.params;
  const [post, setPost] = useState(null);
  const [user, setUser] = useState(null);
  const [liked, setLiked] = useState(false);

  const load = useCallback(async () => {
    const uRaw = await AsyncStorage.getItem('user');
    const u = uRaw ? JSON.parse(uRaw) : null;
    setUser(u);
    try {
      const res = await api.getPost(postId);
      const data = res.data;
      setPost(data);
      setLiked(Array.isArray(data.likedBy) ? data.likedBy.map(String).includes(String(u?.id)) : false);
    } catch (err) {
      console.error('Failed to load post', err);
    }
  }, [postId]);

  useEffect(()=> { load(); }, [load]);

  const displayTimeText = (p) => {
    if (!p) return '—';
    if (p.status === 'scheduled') return p.publishAt ? dayjs(p.publishAt).format('YYYY-MM-DD HH:mm') : '—';
    if (p.publishedAt) return dayjs(p.publishedAt).format('YYYY-MM-DD HH:mm');
    if (p.publishAt) return dayjs(p.publishAt).format('YYYY-MM-DD HH:mm');
    return p.createdAt ? dayjs(p.createdAt).format('YYYY-MM-DD HH:mm') : '—';
  };

  const handleLike = async () => {
    if (!post || !user) return;
    if (String(post.authorId) === String(user.id)) { Alert.alert('Info','You cannot like your own post'); return; }
    try {
      const res = await api.toggleLike(post.id, user.id);
      const updated = res.data;
      setPost(updated);
      setLiked(Array.isArray(updated.likedBy) ? updated.likedBy.map(String).includes(String(user.id)) : false);
    } catch (err) { console.error('Toggle like failed', err); Alert.alert('Error', 'Failed to update like'); }
  };

  const handleDelete = async () => {
    Alert.alert('Delete', 'Are you sure?', [
      {text: 'Cancel'},
      {text: 'Delete', style: 'destructive', onPress: async () => { await api.deletePost(post.id); navigation.goBack(); } }
    ]);
  };

  if (!post) return <Text style={{padding:12}}>Loading...</Text>;

  return (
    <ScrollView contentContainerStyle={{padding:12}}>
      {post.image ? <FastImage source={{uri:post.image}} style={{height:260,borderRadius:8,backgroundColor:'whitesmoke'}} resizeMode={FastImage.resizeMode.contain} /> : null}

      <View style={{flexDirection:'row', justifyContent:'space-between', alignItems:'center', marginTop:12}}>
        <Text style={{fontSize:20, fontWeight:'700'}}>{post.title}</Text>
        <View style={{flexDirection:'row', alignItems:'center'}}>
          <TouchableOpacity onPress={async () => { await handleLike(); await load(); }} style={{marginRight:12}}><Icon name={liked ? 'heart' : 'heart-outline'} size={22} color={liked ? 'red' : undefined} /></TouchableOpacity>

          {user && String(user.id) === String(post.authorId) && (
            <>
              <TouchableOpacity onPress={() => navigation.navigate('EditPost', {post})} style={{marginRight:12}}><Icon name={'pencil-outline'} size={22} /></TouchableOpacity>
              <TouchableOpacity onPress={async () => { await handleDelete(); }}><Icon name={'trash-outline'} size={22} color={'red'} /></TouchableOpacity>
            </>
          )}
        </View>
      </View>

    <Text style={{color:'dimgray', marginTop:8}}>By {post.authorName} • { formatLocal(post.createdAt) }</Text>

<Text style={{marginTop:6, color: post.status === 'scheduled' ? 'orange' : 'gray'}}>
  {post.status === 'scheduled' ? `Scheduled: ${formatLocal(post.publishAt || post.scheduledAt)}` : `Published: ${formatLocal(post.publishedAt || post.publishAt || post.scheduledAt)}`}
</Text>



      <Text style={{marginTop:12, fontSize:16}}>{post.content}</Text>
      <Text style={{marginTop:12}}>Likes: {post.likes || 0}</Text>
    </ScrollView>
  );
}
