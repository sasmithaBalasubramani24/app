import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  DashboardScreen,
  LoginScreen,
  RegisterScreen,
  WelcomeScreen,
} from '../screens';

const Stack = createNativeStackNavigator();

/**
 * Root stack navigator connecting Welcome, Login, Register, and Dashboard screens.
 */
export default function AppNavigator() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="Welcome"
          screenOptions={{ headerShown: false }}
        >
          <Stack.Screen name="Welcome" component={WelcomeScreen} />

          <Stack.Screen name="Login">
            {(props) => (
              <LoginScreen
                {...props}
                onLogin={({ email }) => {
                  const userName = email.split('@')[0] || 'Student';
                  props.navigation.reset({
                    index: 0,
                    routes: [{ name: 'Dashboard', params: { userName } }],
                  });
                }}
              />
            )}
          </Stack.Screen>

          <Stack.Screen name="Register">
            {(props) => (
              <RegisterScreen
                {...props}
                onRegister={({ name }) => {
                  props.navigation.reset({
                    index: 0,
                    routes: [{ name: 'Dashboard', params: { userName: name } }],
                  });
                }}
              />
            )}
          </Stack.Screen>

          <Stack.Screen name="Dashboard" component={DashboardScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
