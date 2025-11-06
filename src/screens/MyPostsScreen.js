
import React, {useEffect, useState} from 'react';
import {View, Text, FlatList, TouchableOpacity, StyleSheet, Alert} from 'react-native';
import api from '../api/api';
import FastImage from 'react-native-fast-image';
import dayjs from 'dayjs';
import { formatLocal } from '../utils/dates';


export default function MyPostsScreen({navigation, user}) {
  const [posts, setPosts] = useState([]);

  const load = async () => {
    try {
      const res = await api.getPosts();
      const my = (res.data || []).filter(p => String(p.authorId) === String(user.id));
      setPosts(my);
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', load);
    load();
    return unsubscribe;
  }, [navigation]);

  const handleDelete = (post) => {
    Alert.alert('Delete', 'Are you sure?', [
      {text:'Cancel'},
      {text:'Delete', style:'destructive', onPress: async ()=>{ await api.deletePost(post.id); load(); }}
    ]);
  };

  const renderItem = ({item}) => (
    <TouchableOpacity onPress={() => navigation.navigate('PostDetails', { postId: item.id })} style={styles.card} activeOpacity={0.9}>
      {item.image ? <View style={styles.imageBox}><FastImage source={{uri:item.image}} style={{width:'100%',height:'100%'}} resizeMode={FastImage.resizeMode.contain} /></View> : null}

      <Text style={styles.title}>{item.title}</Text>
      <Text numberOfLines={2} style={{marginTop:4}}>{item.content}</Text>
     <Text style={styles.meta}>By {item.authorName} • {
  item.status === 'scheduled'
    ? (item.publishAt ? formatLocal(item.publishAt) : formatLocal(item.createdAt))
    : (item.publishedAt ? formatLocal(item.publishedAt) : formatLocal(item.createdAt))
}</Text>



{item.status === 'scheduled' ? <Text style={{color:'orange', marginTop:6}}>Scheduled for: { item.publishAt ? formatLocal(item.publishAt) : '—' }</Text> : null}



      <View style={styles.btnRow}>
        <TouchableOpacity onPress={() => navigation.navigate('EditPost', { post: item })} style={[styles.smallBtn, {backgroundColor:'lightgreen'}]}><Text>Edit</Text></TouchableOpacity>
        <TouchableOpacity onPress={() => handleDelete(item)} style={[styles.smallBtn, {marginLeft:8, backgroundColor:'red'}]}><Text style={{color:'white'}}>Delete</Text></TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={{flex:1}}>
      <View style={{flexDirection:'row', justifyContent:'space-between', padding:12}}>
        <Text style={{fontSize:18}}>My Posts</Text>
        <TouchableOpacity onPress={() => navigation.navigate('CreatePost')} style={styles.fab}><Text style={{color:'white', fontSize:22}}>+</Text></TouchableOpacity>
      </View>
      <FlatList data={posts} keyExtractor={p=>String(p.id)} renderItem={renderItem} contentContainerStyle={{padding:12}} ListEmptyComponent={<Text style={{textAlign:'center', marginTop:20}}>You have not created any posts yet.</Text>} />
    </View>
  );
}

const styles = StyleSheet.create({
  card:{ backgroundColor:'white', padding:12, borderRadius:8, marginBottom:12, elevation:2 },
  title:{ fontSize:16, fontWeight:'700', marginTop:8 },
  meta:{ color:'gray', marginTop:8, fontSize:12 },
  imageBox:{ width:'100%', height:180, borderRadius:8, overflow:'hidden', backgroundColor:'whitesmoke' },
  btnRow:{ flexDirection:'row', marginTop:8 },
  smallBtn:{ padding:8, borderRadius:6 },
  fab:{ width:50, height:50, borderRadius:25, backgroundColor:'dodgerblue', alignItems:'center', justifyContent:'center' }
});
