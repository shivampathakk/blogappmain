import React, { useEffect } from 'react';
import { View, Text, Image, ActivityIndicator, StyleSheet, StatusBar } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function SplashScreen({ navigation, setUser }) {
  useEffect(() => {
    const checkLogin = async () => {
      try {
        const savedUser = await AsyncStorage.getItem('user');
        if (savedUser) {
          const u = JSON.parse(savedUser);
          setUser(u);
          navigation.replace('BlogApp');
        } else {
          navigation.replace('Login');
        }
      } catch (e) {
        console.log('Error reading user:', e);
        navigation.replace('Login');
      }
    };

    const timer = setTimeout(checkLogin, 800); 
    return () => clearTimeout(timer);
  }, [navigation, setUser]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0a0a0a" />
  
      <Image
  source={{ uri: 'https://cdn-icons-png.flaticon.com/512/10026/10026257.png' }}
  style={styles.logo}
/>

      <Text style={styles.title}>Blogging</Text>
      <ActivityIndicator size="small" color="white" style={{ marginTop: 20 }} />
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'midnightblue', 
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 120,
    height: 120,
    resizeMode: 'contain',
    marginBottom: 10,
  },
  title: {
    fontSize: 24,
    color: 'white',
    fontWeight: 'bold',
    letterSpacing: 1,
  },
});
