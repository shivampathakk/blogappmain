
import React, {useEffect, useState} from 'react';
import { View, TextInput, TouchableOpacity, Text, StyleSheet, Alert, ScrollView, Switch } from 'react-native';
import api from '../api/api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ImagePicker from 'react-native-image-crop-picker';
import FastImage from 'react-native-fast-image';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import dayjs from 'dayjs';
import { toISOFromLocal } from '../utils/dates';

export default function EditPostScreen({ route, navigation }) {
  const { post } = route.params;
  const [title, setTitle] = useState(post?.title || '');
  const [content, setContent] = useState(post?.content || '');
  const [image, setImage] = useState(post?.image || null);
  const [warning, setWarning] = useState('');
  const [isScheduled, setIsScheduled] = useState(post?.status === 'scheduled');
  const [scheduledAt, setScheduledAt] = useState(post?.publishAt ? new Date(post.publishAt) : (post?.scheduledAt ? new Date(post.scheduledAt) : null));
  const [pickerMode, setPickerMode] = useState('date');
  const [showPicker, setShowPicker] = useState(false);


  const [datePicked, setDatePicked] = useState(!!(post?.publishAt || post?.scheduledAt));
  const [timePicked, setTimePicked] = useState(!!(post?.publishAt || post?.scheduledAt));

  useEffect(()=> {
    setTitle(post?.title || '');
    setContent(post?.content || '');
    setImage(post?.image || null);
    setIsScheduled(post?.status === 'scheduled');
    setScheduledAt(post?.publishAt ? new Date(post.publishAt) : (post?.scheduledAt ? new Date(post.scheduledAt) : null));
    setDatePicked(!!(post?.publishAt || post?.scheduledAt));
    setTimePicked(!!(post?.publishAt || post?.scheduledAt));
  }, [post]);

  const pickImage = async (mode = 'library', doCrop = false) => {
    try {
      const options = { cropping: doCrop, compressImageQuality:0.8, compressImageMaxWidth:1200, compressImageMaxHeight:1200, mediaType:'photo', includeBase64:false, forceJpg:true };
      const res = mode === 'camera' ? await ImagePicker.openCamera(options) : await ImagePicker.openPicker(options);
      if (!res) return;
      setImage(res.path);
    } catch (e) {
      if (e && e.message && e.message.includes('cancelled')) return;
      console.error('pickImage error', e);
    }
  };

  const onChangeContent = (text) => { if (text.length > 100) setWarning('Description exceeds 100 characters!'); else setWarning(''); setContent(text); };

  const onConfirmPicker = (date) => {
    setShowPicker(false);
    if (pickerMode === 'date') {
      const base = scheduledAt ? new Date(scheduledAt) : new Date();
      base.setFullYear(date.getFullYear(), date.getMonth(), date.getDate());
      setScheduledAt(base);
      setDatePicked(true);
    } else {
      const base = scheduledAt ? new Date(scheduledAt) : new Date();
      base.setHours(date.getHours(), date.getMinutes(), 0, 0);
      setScheduledAt(base);
      setTimePicked(true);
    }
  };

  const submit = async () => {
    try {
      if (!title.trim() || !content.trim()) { Alert.alert('Error','Title and description required'); return; }
      if (content.length > 100) { Alert.alert('Error','Description must be at most 100 characters'); return; }

      let publishAtISO = null;
      let scheduledByISO = null;

      if (isScheduled) {
        if (!scheduledAt) { Alert.alert('Error','Please pick date & time for scheduling'); return; }
        if (!datePicked || !timePicked) { Alert.alert('Error','Please pick both date and time for scheduling'); return; }

        publishAtISO = toISOFromLocal(new Date(scheduledAt));
        const now = new Date();
        const minDelayMs = 30 * 1000;
        if (new Date(publishAtISO).getTime() - now.getTime() < minDelayMs) {
          Alert.alert('Pick later time', 'Please choose a time at least 30 seconds in the future to avoid immediate publish.');
          return;
        }
        scheduledByISO = new Date().toISOString();
      }

      let user = null;
      try { const raw = await AsyncStorage.getItem('user'); if (raw) user = JSON.parse(raw); } catch (e) { console.warn('Could not read user', e); }

      const payload = {
        title: title.trim(),
        content: content.trim(),
        image: image || null,
        likes: post?.likes ?? 0,
        likedBy: post?.likedBy ?? [],
        authorId: (user && user.id) || post?.authorId || null,
        authorName: (user && user.name) || post?.authorName || '',
        status: isScheduled ? 'scheduled' : 'published',
        publishAt: isScheduled ? publishAtISO : null,
        scheduledAt: isScheduled ? publishAtISO : null,
        publishedAt: isScheduled ? null : new Date().toISOString(),
        scheduledBy: scheduledByISO
      };

      console.log('[EditPost] payload', JSON.stringify(payload, null, 2));
      await api.updatePost(post.id, payload);
      navigation.goBack();
    } catch (err) {
      console.error('updatePost error', err);
      Alert.alert('Error', 'Failed to update post.');
    }
  };

  const onToggleSchedule = (val) => {
    setIsScheduled(val);
    if (!val) {
      setScheduledAt(null);
      setDatePicked(false);
      setTimePicked(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={{padding:16}}>
      <Text style={styles.label}>Title</Text>
      <TextInput placeholder="Title" style={styles.input} value={title} onChangeText={setTitle} />
      <Text style={styles.label}>Description (max 100 chars)</Text>
      <TextInput placeholder="Description" style={[styles.input, {height:120, textAlignVertical:'top'}]} multiline value={content} onChangeText={onChangeContent} />
      <Text style={styles.counter}>{content.length}/100</Text>
      {warning ? <Text style={styles.warn}>{warning}</Text> : null}

      {image ? <FastImage source={{uri:image}} style={{height:200,borderRadius:8,marginBottom:8,backgroundColor:'#f2f2f2'}} resizeMode={FastImage.resizeMode.contain} /> : null}

      <View style={{flexDirection:'row', gap:8}}>
        <TouchableOpacity style={styles.btn} onPress={()=>pickImage('library', false)}><Text style={styles.btnText}>Pick Image</Text></TouchableOpacity>
        <TouchableOpacity style={[styles.btn,{backgroundColor:'#0069d9'}]} onPress={()=>pickImage('library', true)}><Text style={styles.btnText}>Pick & Crop</Text></TouchableOpacity>
        <TouchableOpacity style={[styles.btn,{backgroundColor:'grey'}]} onPress={()=>pickImage('camera', true)}><Text style={styles.btnText}>Camera & Crop</Text></TouchableOpacity>
      </View>

      <View style={{flexDirection:'row',alignItems:'center',marginTop:12,justifyContent:'space-between'}}>
        <Text style={{fontWeight:'600'}}>Schedule post</Text>
        <Switch value={isScheduled} onValueChange={onToggleSchedule} />
      </View>

      {isScheduled ? (
        <View style={{marginTop:8}}>
          <Text style={{marginBottom:6}}>Pick date and time (both required)</Text>
          <View style={{flexDirection:'row', gap:8}}>
            <TouchableOpacity style={[styles.btn,{flex:0.48}]} onPress={()=>{setPickerMode('date'); setShowPicker(true);}}><Text style={styles.btnText}>Pick Date</Text></TouchableOpacity>
            <TouchableOpacity style={[styles.btn,{flex:0.48}]} onPress={()=>{setPickerMode('time'); setShowPicker(true);}}><Text style={styles.btnText}>Pick Time</Text></TouchableOpacity>
          </View>

          <Text style={{marginTop:8}}>
            {scheduledAt ? `${dayjs(scheduledAt).format('YYYY-MM-DD HH:mm')} ${datePicked && timePicked ? '' : '(pick both)'}` : 'No date/time selected'}
          </Text>

          <DateTimePickerModal isVisible={showPicker} mode={pickerMode} onConfirm={onConfirmPicker} onCancel={()=>setShowPicker(false)} />
        </View>
      ) : null}

      <TouchableOpacity style={[styles.btn,{backgroundColor:'#28a745', marginTop:12}]} onPress={submit}><Text style={styles.btnText}>Save</Text></TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  label:{ fontWeight:'600', marginBottom:6 },
  input:{ borderWidth:1, borderColor:'lightgray', borderRadius:8, padding:12, marginBottom:8 },
  btn:{ backgroundColor:'dodgerblue', padding:12, borderRadius:8, alignItems:'center', flex:1, marginTop:8 },
  btnText:{ color:'white', fontWeight:'600' },
  counter:{ textAlign:'right', color:'gray', marginBottom:6 },
  warn:{ color:'red', marginBottom:6 }
});
