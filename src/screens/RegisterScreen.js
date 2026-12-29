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
 * Student-friendly MathLens Registration Screen with name, email, password,
 * and confirm password validation, reusing common UI components.
 */
export default function RegisterScreen({
  navigation,
  onRegister,
  onLoginPress,
  onBackPress,
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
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

  const handleLogin = () => {
    if (onLoginPress) {
      onLoginPress();
    } else if (navigation?.navigate) {
      navigation.navigate('Login');
    }
  };

  const clearFieldError = (field) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (formError) setFormError('');
  };

  const validate = () => {
    const nextErrors = {};
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      nextErrors.name = 'Name is required';
    } else if (trimmedName.length < 2) {
      nextErrors.name = 'Name must be at least 2 characters';
    }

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

    if (!confirmPassword) {
      nextErrors.confirmPassword = 'Please confirm your password';
    } else if (confirmPassword !== password) {
      nextErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    setFormError('');
    setIsSubmitting(true);
    try {
      if (onRegister) {
        await onRegister({
          name: name.trim(),
          email: email.trim(),
          password,
        });
      }
    } catch (err) {
      setFormError(err?.message || 'Unable to create account. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppHeader
        title="Create Account"
        subtitle="Join MathLens today"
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
              <Text style={styles.badgeText}>Start Learning</Text>
            </View>
            <Text style={styles.heading}>Set up your student profile</Text>
            <Text style={styles.subheading}>
              Track your progress, save solved problems, and build daily streaks.
            </Text>
          </View>

          <AppCard variant="elevated" style={styles.formCard}>
            {formError ? (
              <View style={styles.formErrorBox}>
                <Text style={styles.formErrorText}>{formError}</Text>
              </View>
            ) : null}

            <AppInput
              label="Full Name"
              value={name}
              onChangeText={(text) => {
                setName(text);
                clearFieldError('name');
              }}
              placeholder="Alex Johnson"
              autoCapitalize="words"
              textContentType="name"
              error={errors.name}
            />

            <AppInput
              label="Email Address"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                clearFieldError('email');
              }}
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
              onChangeText={(text) => {
                setPassword(text);
                clearFieldError('password');
              }}
              placeholder="At least 6 characters"
              secureTextEntry
              autoCapitalize="none"
              textContentType="newPassword"
              error={errors.password}
            />

            <AppInput
              label="Confirm Password"
              value={confirmPassword}
              onChangeText={(text) => {
                setConfirmPassword(text);
                clearFieldError('confirmPassword');
              }}
              placeholder="Re-enter your password"
              secureTextEntry
              autoCapitalize="none"
              textContentType="newPassword"
              error={errors.confirmPassword}
            />

            <AppButton
              title="Register"
              variant="primary"
              size="lg"
              loading={isSubmitting}
              onPress={handleSubmit}
              style={styles.submitButton}
            />
          </AppCard>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <TouchableOpacity onPress={handleLogin} accessibilityRole="link">
              <Text style={styles.footerLink}>Login</Text>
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
    backgroundColor: colors.mintLight,
    paddingVertical: spacing.xxs + 2,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    marginBottom: spacing.sm,
  },
  badgeText: {
    fontSize: fonts.size.xs,
    fontWeight: fonts.weight.bold,
    color: colors.mint,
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
