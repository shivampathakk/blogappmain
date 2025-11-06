
import React, {useState} from 'react';
import {View, Text, TextInput, StyleSheet, TouchableOpacity, Alert, ScrollView} from 'react-native';
import {Formik} from 'formik';
import * as Yup from 'yup';
import api from '../api/api';
import Icon from 'react-native-vector-icons/Ionicons'; // 👁️

const SignupSchema = Yup.object().shape({
  name: Yup.string().required('Required').min(10, 'Name must be at least 10 characters'),
  email: Yup.string().email('Invalid email').required('Required'),
  phone: Yup.string().required('Required').matches(/^\d{10}$/, 'Phone must be 10 digits'),
  password: Yup.string().required('Required')
    .min(6, 'At least 6 characters')
    .matches(/[A-Z]/, 'At least one uppercase')
    .matches(/[a-z]/, 'At least one lowercase')
    .matches(/[0-9]/, 'At least one number'),
  confirmPassword: Yup.string().oneOf([Yup.ref('password'), null], 'Passwords must match'),
});

export default function SignupScreen({navigation}) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleSubmit = async (values, {setSubmitting}) => {
    try {
      const exists = await api.getUserByEmail(values.email);
      if (exists.data && exists.data.length > 0) {
        Alert.alert('Error', 'Email already registered');
        setSubmitting(false);
        return;
      }

      const payload = {
        name: values.name,
        email: values.email,
        phone: values.phone,
        password: values.password,
      };
      await api.signup(payload);
      Alert.alert('Success', 'Account created. Please login.');
      navigation.navigate('Login');
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Could not create account');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Formik
        initialValues={{name: '', email: '', phone: '', password: '', confirmPassword: ''}}
        onSubmit={handleSubmit}
        validationSchema={SignupSchema}>
        {({handleChange, handleBlur, handleSubmit, values, errors, touched, isSubmitting}) => (
          <View>
            <TextInput
              placeholder="Name"
              style={styles.input}
              onChangeText={handleChange('name')}
              onBlur={handleBlur('name')}
              value={values.name}
            />
            {errors.name && touched.name && <Text style={styles.err}>{errors.name}</Text>}

            <TextInput
              placeholder="Email"
              style={styles.input}
              keyboardType="email-address"
              autoCapitalize="none"
              onChangeText={handleChange('email')}
              onBlur={handleBlur('email')}
              value={values.email}
            />
            {errors.email && touched.email && <Text style={styles.err}>{errors.email}</Text>}

            <TextInput
              placeholder="Phone"
              style={styles.input}
              keyboardType="phone-pad"
              onChangeText={handleChange('phone')}
              onBlur={handleBlur('phone')}
              value={values.phone}
            />
            {errors.phone && touched.phone && <Text style={styles.err}>{errors.phone}</Text>}

            {/* Password field with eye icon */}
            <View style={styles.passwordContainer}>
              <TextInput
                placeholder="Password"
                style={styles.passwordInput}
                secureTextEntry={!showPassword}
                onChangeText={handleChange('password')}
                onBlur={handleBlur('password')}
                value={values.password}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeIcon}>
                <Icon name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={22} color="#666" />
              </TouchableOpacity>
            </View>
            {errors.password && touched.password && <Text style={styles.err}>{errors.password}</Text>}

            {/* Confirm password field with eye icon */}
            <View style={styles.passwordContainer}>
              <TextInput
                placeholder="Confirm Password"
                style={styles.passwordInput}
                secureTextEntry={!showConfirm}
                onChangeText={handleChange('confirmPassword')}
                onBlur={handleBlur('confirmPassword')}
                value={values.confirmPassword}
              />
              <TouchableOpacity onPress={() => setShowConfirm(!showConfirm)} style={styles.eyeIcon}>
                <Icon name={showConfirm ? 'eye-off-outline' : 'eye-outline'} size={22} color="#666" />
              </TouchableOpacity>
            </View>
            {errors.confirmPassword && touched.confirmPassword && (
              <Text style={styles.err}>{errors.confirmPassword}</Text>
            )}

            <TouchableOpacity style={styles.btn} onPress={handleSubmit} disabled={isSubmitting}>
              <Text style={styles.btnText}>{isSubmitting ? 'Creating...' : 'Sign up'}</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => navigation.replace('Login')}>
              <Text style={{textAlign: 'center', marginTop: 12}}>
                Already have an account? Login
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </Formik>
    </ScrollView>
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
    marginBottom: 6,
  },
});
