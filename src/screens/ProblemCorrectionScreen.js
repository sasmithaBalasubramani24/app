import React, { useState } from 'react';
import {
  Image,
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
import { createProblem } from '../data';
import { analyzeMathFeatures } from '../services';
import { colors, fonts, layout, radii, spacing } from '../theme/theme';

const QUICK_SYMBOLS = ['+', '-', '×', '÷', '=', '(', ')', '/', '^', '√', 'x', 'y'];

/**
 * MathLens Problem Correction Screen
 * Displays recognized OCR math text in an editable field with quick symbol
 * shortcuts so students can fix recognition mistakes before solving.
 */
export default function ProblemCorrectionScreen({
  navigation,
  route,
  onConfirmProblem,
}) {
  const { problem, ocrResult, capturedImage } = route?.params || {};
  const initialText =
    ocrResult?.expression ||
    problem?.image?.preview ||
    problem?.question ||
    '';

  const [expression, setExpression] = useState(initialText);
  const [error, setError] = useState('');

  const isEdited = expression.trim() !== initialText.trim();
  const features = analyzeMathFeatures(expression);

  const handleBack = () => {
    if (navigation?.goBack) {
      navigation.goBack();
    }
  };

  const handleExpressionChange = (text) => {
    setExpression(text);
    if (error) setError('');
  };

  const handleInsertSymbol = (symbol) => {
    setExpression((prev) => `${prev}${symbol}`);
    if (error) setError('');
  };

  const handleReset = () => {
    setExpression(initialText);
    setError('');
  };

  const handleSolve = () => {
    const trimmed = expression.trim();
    if (!trimmed) {
      setError('Please enter or correct the math expression before solving.');
      return;
    }

    const updatedProblem = createProblem({
      ...(problem || {}),
      id: problem?.id || `corrected-${Date.now()}`,
      question: `Solve: ${trimmed}`,
      image: {
        ...(problem?.image || {}),
        uri: capturedImage?.uri || problem?.image?.uri || null,
        preview: trimmed,
        caption: isEdited ? 'Corrected by student' : 'Scanned math problem',
      },
      topic: features.topic,
      hints: problem?.hints || [],
      solutionSteps: problem?.solutionSteps || [],
      finalAnswer: problem?.finalAnswer || '',
    });

    if (onConfirmProblem) {
      onConfirmProblem({
        problem: updatedProblem,
        correctedExpression: trimmed,
        wasEdited: isEdited,
      });
      return;
    }

    if (navigation?.navigate) {
      try {
        navigation.navigate('Solution', {
          problem: updatedProblem,
          correctedExpression: trimmed,
          capturedImage,
        });
      } catch {
        // Solution screen not registered yet
      }
    }
  };

  const confidencePercent =
    typeof ocrResult?.confidence === 'number'
      ? `${Math.round(ocrResult.confidence * 100)}% match`
      : null;

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppHeader
        variant="primary"
        title="Check & Edit"
        subtitle="Verify the recognised math"
        onBackPress={navigation?.goBack ? handleBack : undefined}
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
          {capturedImage?.uri ? (
            <AppCard
              variant="base"
              title="Scanned Image"
              badge={confidencePercent || features.topic}
              badgeColor={colors.primary}
              badgeBg={colors.primaryLight}
              style={styles.imageCard}
            >
              <View style={styles.imageWrapper}>
                <Image
                  source={{ uri: capturedImage.uri }}
                  style={styles.image}
                  resizeMode="contain"
                />
              </View>
            </AppCard>
          ) : null}

          <AppCard
            variant="elevated"
            title="Recognised Expression"
            subtitle="Edit any misread numbers, fractions, or symbols"
            badge={isEdited ? 'Edited' : features.topic}
            badgeColor={isEdited ? colors.warning : colors.mint}
            badgeBg={isEdited ? colors.accentLight : colors.mintLight}
          >
            <AppInput
              label="Math Problem"
              value={expression}
              onChangeText={handleExpressionChange}
              placeholder="e.g. 2x + 5 = 17"
              multiline
              autoCapitalize="none"
              autoCorrect={false}
              error={error}
              helperText="Tip: Use (a)/(b) for fractions and ^ for exponents."
              inputStyle={styles.expressionInput}
            />

            <Text style={styles.symbolsLabel}>Quick Symbols</Text>
            <View style={styles.symbolsGrid}>
              {QUICK_SYMBOLS.map((sym) => (
                <TouchableOpacity
                  key={sym}
                  onPress={() => handleInsertSymbol(sym)}
                  style={styles.symbolPill}
                  accessibilityRole="button"
                  accessibilityLabel={`Insert ${sym}`}
                >
                  <Text style={styles.symbolText}>{sym}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.actions}>
              <AppButton
                title="Solve Step by Step"
                variant="primary"
                size="lg"
                onPress={handleSolve}
              />
              {isEdited ? (
                <AppButton
                  title="Reset to Original"
                  variant="ghost"
                  size="md"
                  onPress={handleReset}
                />
              ) : null}
            </View>
          </AppCard>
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
    padding: spacing.md,
    paddingBottom: spacing.xl,
    gap: spacing.md,
    ...layout.centeredContent,
  },
  imageCard: {
    padding: spacing.md,
  },
  imageWrapper: {
    height: 150,
    borderRadius: radii.md,
    overflow: 'hidden',
    backgroundColor: colors.surfaceAlt,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  expressionInput: {
    fontFamily: fonts.family.mono,
    fontSize: fonts.size.lg,
    fontWeight: fonts.weight.semibold,
    minHeight: 76,
  },
  symbolsLabel: {
    ...fonts.presets.label,
    marginBottom: spacing.xs,
  },
  symbolsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginBottom: spacing.lg,
  },
  symbolPill: {
    minWidth: 40,
    height: 38,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.sm,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  symbolText: {
    fontSize: fonts.size.md,
    fontWeight: fonts.weight.bold,
    color: colors.primary,
  },
  actions: {
    gap: spacing.sm,
  },
});
