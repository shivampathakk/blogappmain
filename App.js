
import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import SignupScreen from './src/screens/SignupScreen';
import LoginScreen from './src/screens/LoginScreen';
import HomeScreen from './src/screens/HomeScreen';
import CreatePostScreen from './src/screens/CreatePostScreen';
import EditPostScreen from './src/screens/EditPostScreen';
import MyPostsScreen from './src/screens/MyPostsScreen';
import PostDetailsScreen from './src/screens/PostDetailsScreen';
import SplashScreen from './src/screens/SplashScreen';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Ionicons from 'react-native-vector-icons/Ionicons';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function AppTabs({ user, setUser }) {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          if (route.name === 'HomeTab') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'MyPostsTab') {
            iconName = focused ? 'document-text' : 'document-text-outline';
          }
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarStyle: { backgroundColor: 'white' },
        tabBarActiveTintColor: 'dodgerblue',
        tabBarInactiveTintColor: 'black',
      })}
    >
      <Tab.Screen name="HomeTab" options={{ title: 'Home' }}>
        {props => <HomeScreen {...props} user={user} setUser={setUser} />}
      </Tab.Screen>

      <Tab.Screen name="MyPostsTab" options={{ title: 'My Posts' }}>
        {props => <MyPostsScreen {...props} user={user} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

export default function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const load = async () => {
      const s = await AsyncStorage.getItem('user');
      if (s) setUser(JSON.parse(s));
    };
    load();
  }, []);

  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Splash" screenOptions={{ headerShown: true }}>
 
        <Stack.Screen name="Splash">
          {props => <SplashScreen {...props} setUser={setUser} />}
        </Stack.Screen>

    
        <Stack.Screen name="Login">
          {props => <LoginScreen {...props} setUser={setUser} />}
        </Stack.Screen>
        <Stack.Screen name="Signup" component={SignupScreen} />

    
        <Stack.Screen name="BlogApp"  options={{
          headerTitleStyle: {
            fontWeight: "bold",
            fontStyle: "italic",
            fontSize: 30,
           
          }
      
    }
        }>
          {props => <AppTabs {...props} user={user} setUser={setUser} />}
        </Stack.Screen>

        <Stack.Screen name="PostDetails" component={PostDetailsScreen} />
        <Stack.Screen name="CreatePost" component={CreatePostScreen} />
        <Stack.Screen name="EditPost" component={EditPostScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
