
import React, {useState} from 'react';
import {View, TextInput, StyleSheet, TouchableOpacity, Text, Alert} from 'react-native';
import {Formik} from 'formik';
import * as Yup from 'yup';
import api from '../api/api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/Ionicons'; 

const LoginSchema = Yup.object().shape({
  email: Yup.string().email('Invalid email').required('Required'),
  password: Yup.string().required('Required'),
});

export default function LoginScreen({navigation, setUser}) {
  const [showPassword, setShowPassword] = useState(false);
const handleLogin = async (values, { setSubmitting }) => {
  try {
    const res = await api.getUserByEmail(values.email);
    const users = res.data;

    if (users.length === 0) {
      Alert.alert('Error', 'User not found');
      setSubmitting(false);
      return;
    }

    const user = users[0];
    if (user.password !== values.password) {
      Alert.alert('Error', 'Wrong password');
      setSubmitting(false);
      return;
    }

    await AsyncStorage.setItem('user', JSON.stringify(user));
    setUser(user);

    navigation.replace('BlogApp');
  } catch (err) {
    console.error(err);
    Alert.alert('Error', 'Login failed');
  } finally {
    setSubmitting(false);
  }
};


  return (
    <View style={styles.container}>
      <Formik
        initialValues={{email: '', password: ''}}
        onSubmit={handleLogin}
        validationSchema={LoginSchema}>
        {({
          handleChange,
          handleBlur,
          handleSubmit,
          values,
          errors,
          touched,
          isSubmitting,
        }) => (
          <>
            <TextInput
              placeholder="Email"
              style={styles.input}
              autoCapitalize="none"
              onChangeText={handleChange('email')}
              onBlur={handleBlur('email')}
              value={values.email}
            />
            {errors.email && touched.email && (
              <Text style={styles.err}>{errors.email}</Text>
            )}

           
            <View style={styles.passwordContainer}>
              <TextInput
                placeholder="Password"
                style={styles.passwordInput}
                secureTextEntry={!showPassword}
                onChangeText={handleChange('password')}
                onBlur={handleBlur('password')}
                value={values.password}
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                style={styles.eyeIcon}>
                <Icon
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={22}
                  color="#666"
                />
              </TouchableOpacity>
            </View>
            {errors.password && touched.password && (
              <Text style={styles.err}>{errors.password}</Text>
            )}

            <TouchableOpacity
              style={styles.btn}
              onPress={handleSubmit}
              disabled={isSubmitting}>
              <Text style={styles.btnText}>
                {isSubmitting ? 'Logging...' : 'Login'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => navigation.replace('Signup')}>
              <Text style={{textAlign: 'center', marginTop: 12}}>
                Don't have an account? Sign up
              </Text>
            </TouchableOpacity>
          </>
        )}
      </Formik>
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: 'lightgray',
    padding: 12,
    borderRadius: 8,
    marginBottom: 6,
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'lightgray',
    borderRadius: 8,
    marginBottom: 6,
  },
  passwordInput: {
    flex: 1,
    padding: 12,
  },
  eyeIcon: {
    padding: 10,
  },
  btn: {
    backgroundColor: 'dodgerblue',
    padding: 12,
    borderRadius: 8,
    marginTop: 10,
  },
  btnText: {
    color: 'white',
    textAlign: 'center',
    fontWeight: '600',
  },
  err: {
    color: 'red',
  },
});
