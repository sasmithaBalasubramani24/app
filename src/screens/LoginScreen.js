import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { AppButton, AppCard, AppHeader, AppInput } from '../components';
import { colors, fonts, radii, spacing } from '../theme/theme';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Student-friendly MathLens Login Screen with email/password validation,
 * show/hide password toggle, and loading state.
 */
export default function LoginScreen({
  navigation,
  onLogin,
  onRegisterPress,
  onBackPress,
}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleBack = () => {
    if (onBackPress) {
      onBackPress();
    } else if (navigation?.goBack) {
      navigation.goBack();
    }
  };

  const handleRegister = () => {
    if (onRegisterPress) {
      onRegisterPress();
    } else if (navigation?.navigate) {
      navigation.navigate('Register');
    }
  };

  const validate = () => {
    const nextErrors = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      nextErrors.email = 'Email is required';
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address';
    }

    if (!password) {
      nextErrors.password = 'Password is required';
    } else if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleEmailChange = (text) => {
    setEmail(text);
    if (errors.email) {
      setErrors((prev) => ({ ...prev, email: '' }));
    }
    if (formError) setFormError('');
  };

  const handlePasswordChange = (text) => {
    setPassword(text);
    if (errors.password) {
      setErrors((prev) => ({ ...prev, password: '' }));
    }
    if (formError) setFormError('');
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    setFormError('');
    setIsSubmitting(true);
    try {
      if (onLogin) {
        await onLogin({ email: email.trim(), password });
      }
    } catch (err) {
      setFormError(err?.message || 'Unable to sign in. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppHeader
        title="Welcome Back"
        subtitle="Sign in to continue learning"
        onBackPress={onBackPress || navigation?.goBack ? handleBack : undefined}
      />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.introBanner}>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>MathLens</Text>
            </View>
            <Text style={styles.heading}>Log in to your account</Text>
            <Text style={styles.subheading}>
              Pick up your daily math streak and step-by-step lessons.
            </Text>
          </View>

          <AppCard variant="elevated" style={styles.formCard}>
            {formError ? (
              <View style={styles.formErrorBox}>
                <Text style={styles.formErrorText}>{formError}</Text>
              </View>
            ) : null}

            <AppInput
              label="Email Address"
              value={email}
              onChangeText={handleEmailChange}
              placeholder="student@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              textContentType="emailAddress"
              error={errors.email}
            />

            <AppInput
              label="Password"
              value={password}
              onChangeText={handlePasswordChange}
              placeholder="Enter your password"
              secureTextEntry
              autoCapitalize="none"
              textContentType="password"
              error={errors.password}
            />

            <AppButton
              title="Login"
              variant="primary"
              size="lg"
              loading={isSubmitting}
              onPress={handleSubmit}
              style={styles.submitButton}
            />
          </AppCard>

          <View style={styles.footer}>
            <Text style={styles.footerText}>New to MathLens? </Text>
            <TouchableOpacity onPress={handleRegister} accessibilityRole="link">
              <Text style={styles.footerLink}>Create an account</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl,
    justifyContent: 'center',
  },
  introBanner: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  badge: {
    backgroundColor: colors.primaryLight,
    paddingVertical: spacing.xxs + 2,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    marginBottom: spacing.sm,
  },
  badgeText: {
    fontSize: fonts.size.xs,
    fontWeight: fonts.weight.bold,
    color: colors.primary,
    letterSpacing: 0.4,
  },
  heading: {
    ...fonts.presets.h1,
    textAlign: 'center',
  },
  subheading: {
    ...fonts.presets.subtitle,
    fontSize: fonts.size.sm,
    textAlign: 'center',
    marginTop: spacing.xs,
    paddingHorizontal: spacing.sm,
  },
  formCard: {
    padding: spacing.lg,
  },
  formErrorBox: {
    backgroundColor: colors.errorLight,
    borderRadius: radii.sm,
    padding: spacing.sm,
    marginBottom: spacing.md,
  },
  formErrorText: {
    color: colors.error,
    fontSize: fonts.size.sm,
    fontWeight: fonts.weight.medium,
    textAlign: 'center',
  },
  submitButton: {
    marginTop: spacing.xs,
    width: '100%',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  footerText: {
    ...fonts.presets.body,
    color: colors.textSecondary,
  },
  footerLink: {
    ...fonts.presets.body,
    fontWeight: fonts.weight.bold,
    color: colors.primary,
  },
});
