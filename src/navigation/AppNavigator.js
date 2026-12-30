import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppLoader } from '../components';
import { useAuth } from '../context';
import {
  DashboardScreen,
  HistoryScreen,
  LoginScreen,
  ProblemCorrectionScreen,
  RegisterScreen,
  ScanProblemScreen,
  SolutionScreen,
  WeaknessReportScreen,
  WelcomeScreen,
} from '../screens';

const Stack = createNativeStackNavigator();

/**
 * Root stack navigator connecting Welcome, Login, Register, and Dashboard screens
 * with AuthContext session persistence.
 */
export default function AppNavigator() {
  const { user, isLoading, login, register, logout } = useAuth();

  if (isLoading) {
    return (
      <SafeAreaProvider>
        <AppLoader variant="fullscreen" message="Restoring your session..." />
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          {user ? (
            <>
              <Stack.Screen name="Dashboard">
                {(props) => (
                  <DashboardScreen
                    {...props}
                    route={{
                      ...props.route,
                      params: { ...props.route?.params, userName: user.name },
                    }}
                    onLogout={logout}
                  />
                )}
              </Stack.Screen>
              <Stack.Screen name="ScanProblems" component={ScanProblemScreen} />
              <Stack.Screen
                name="ProblemCorrection"
                component={ProblemCorrectionScreen}
              />
              <Stack.Screen name="Solution" component={SolutionScreen} />
              <Stack.Screen
                name="MyProgress"
                component={WeaknessReportScreen}
              />
              <Stack.Screen
                name="LearningHistory"
                component={HistoryScreen}
              />
            </>
          ) : (
            <>
              <Stack.Screen name="Welcome" component={WelcomeScreen} />
              <Stack.Screen name="Login">
                {(props) => <LoginScreen {...props} onLogin={login} />}
              </Stack.Screen>
              <Stack.Screen name="Register">
                {(props) => <RegisterScreen {...props} onRegister={register} />}
              </Stack.Screen>
            </>
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
