import React, { useRef, useState } from 'react';
import {
  Image,
  Linking,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { AppButton, AppCard, AppHeader, AppLoader } from '../components';
import { recognizeMathFromImage } from '../services';
import { colors, fonts, radii, shadows, spacing } from '../theme/theme';

/**
 * MathLens Scan Problem Screen using expo-camera and expo-image-picker
 * with image preview (Retake, Gallery, Recognise), loading, and error handling.
 */
export default function ScanProblemScreen({
  navigation,
  onProblemCaptured,
  onRecogniseProblem,
}) {
  const cameraRef = useRef(null);
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [facing, setFacing] = useState('back');
  const [flashEnabled, setFlashEnabled] = useState(false);
  const [capturedImage, setCapturedImage] = useState(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [isRecognising, setIsRecognising] = useState(false);
  const [imageLoadError, setImageLoadError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleBack = () => {
    if (navigation?.goBack) {
      navigation.goBack();
    }
  };

  const handleTakePhoto = async () => {
    if (!cameraRef.current || isCapturing) return;

    setErrorMessage('');
    setImageLoadError(false);
    setIsCapturing(true);
    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.85,
      });
      if (photo?.uri) {
        setCapturedImage({
          uri: photo.uri,
          width: photo.width,
          height: photo.height,
          source: 'camera',
        });
      } else {
        setErrorMessage('No image was returned from the camera. Please try again.');
      }
    } catch {
      setErrorMessage('Could not capture photo. Please try again.');
    } finally {
      setIsCapturing(false);
    }
  };

  const handlePickFromGallery = async () => {
    if (isRecognising) return;

    setErrorMessage('');
    try {
      const mediaPermission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!mediaPermission.granted) {
        setErrorMessage(
          mediaPermission.canAskAgain
            ? 'Photo library permission is needed to pick a math problem image.'
            : 'Photo library access is disabled. Please enable it in device settings.'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.85,
      });

      if (!result.canceled && result.assets?.length > 0) {
        const asset = result.assets[0];
        setImageLoadError(false);
        setCapturedImage({
          uri: asset.uri,
          width: asset.width,
          height: asset.height,
          source: 'gallery',
        });
      }
    } catch {
      setErrorMessage('Could not open image picker. Please try again.');
    }
  };

  const handleRetake = () => {
    if (isRecognising) return;
    setErrorMessage('');
    setImageLoadError(false);
    setCapturedImage(null);
  };

  const handleRecognise = async () => {
    if (!capturedImage || isRecognising) return;
    if (imageLoadError) {
      setErrorMessage('This image could not be loaded. Please retake or pick another.');
      return;
    }

    setErrorMessage('');
    setIsRecognising(true);
    try {
      if (onRecogniseProblem) {
        await onRecogniseProblem(capturedImage);
        return;
      }

      const ocrResult = await recognizeMathFromImage(capturedImage);
      if (!ocrResult.ok) {
        setErrorMessage(ocrResult.message);
        return;
      }

      if (onProblemCaptured) {
        await onProblemCaptured({
          capturedImage,
          ocrResult,
          problem: ocrResult.problem,
        });
      } else if (navigation?.navigate) {
        try {
          navigation.navigate('ProblemCorrection', {
            problem: ocrResult.problem,
            ocrResult,
            capturedImage,
          });
        } catch {
          // ProblemCorrection screen not registered yet
        }
      }
    } catch {
      setErrorMessage(
        'Failed to recognise the math problem. Please try again.'
      );
    } finally {
      setIsRecognising(false);
    }
  };

  const renderPermissionState = () => {
    if (!cameraPermission) {
      return (
        <AppLoader
          variant="card"
          message="Checking camera permissions..."
          style={styles.permissionCard}
        />
      );
    }

    return (
      <AppCard
        variant="tintedPrimary"
        title="Camera Access Needed"
        subtitle="Allow camera access to snap handwritten or printed math equations."
        badge="Permission"
        style={styles.permissionCard}
      >
        <View style={styles.permissionActions}>
          {cameraPermission.canAskAgain ? (
            <AppButton
              title="Enable Camera"
              variant="primary"
              size="md"
              onPress={requestCameraPermission}
            />
          ) : (
            <AppButton
              title="Open Settings"
              variant="primary"
              size="md"
              onPress={() => Linking.openSettings()}
            />
          )}
          <AppButton
            title="Choose from Gallery"
            variant="outline"
            size="md"
            onPress={handlePickFromGallery}
          />
        </View>
      </AppCard>
    );
  };

  const renderPreviewState = () => (
    <ScrollView
      contentContainerStyle={styles.previewScroll}
      showsVerticalScrollIndicator={false}
    >
      <AppCard
        variant="elevated"
        title="Image Preview"
        subtitle={
          capturedImage.source === 'camera'
            ? 'Captured with camera'
            : 'Selected from gallery'
        }
        badge={isRecognising ? 'Scanning...' : 'Ready'}
        badgeColor={isRecognising ? colors.primary : colors.mint}
        badgeBg={isRecognising ? colors.primaryLight : colors.mintLight}
      >
        <View style={styles.previewImageWrapper}>
          {imageLoadError ? (
            <View style={styles.imageErrorBox}>
              <Text style={styles.imageErrorText}>
                Unable to display this image.
              </Text>
            </View>
          ) : (
            <Image
              source={{ uri: capturedImage.uri }}
              style={styles.previewImage}
              resizeMode="contain"
              onError={() => setImageLoadError(true)}
            />
          )}

          {isRecognising ? (
            <View style={styles.recognisingOverlay}>
              <AppLoader
                variant="card"
                message="Recognising math problem..."
              />
            </View>
          ) : null}
        </View>

        <View style={styles.previewActions}>
          <AppButton
            title="Recognise"
            variant="primary"
            size="lg"
            loading={isRecognising}
            disabled={imageLoadError}
            onPress={handleRecognise}
          />

          <View style={styles.secondaryPreviewRow}>
            <AppButton
              title="Retake"
              variant="outline"
              size="md"
              disabled={isRecognising}
              onPress={handleRetake}
              style={styles.secondaryPreviewButton}
            />
            <AppButton
              title="Gallery"
              variant="ghost"
              size="md"
              disabled={isRecognising}
              onPress={handlePickFromGallery}
              style={styles.secondaryPreviewButton}
            />
          </View>
        </View>
      </AppCard>
    </ScrollView>
  );

  const renderCameraState = () => (
    <View style={styles.cameraSection}>
      <View style={styles.cameraContainer}>
        <CameraView
          ref={cameraRef}
          style={styles.camera}
          facing={facing}
          enableTorch={flashEnabled}
        >
          <View style={styles.cameraOverlay}>
            <View style={styles.topControls}>
              <TouchableOpacity
                onPress={() => setFlashEnabled((prev) => !prev)}
                style={styles.overlayPill}
                accessibilityRole="button"
              >
                <Text style={styles.overlayPillText}>
                  {flashEnabled ? 'Flash: On' : 'Flash: Off'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() =>
                  setFacing((prev) => (prev === 'back' ? 'front' : 'back'))
                }
                style={styles.overlayPill}
                accessibilityRole="button"
              >
                <Text style={styles.overlayPillText}>Flip</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.frameGuide}>
              <Text style={styles.frameHint}>
                Align handwritten or printed math inside the frame
              </Text>
            </View>
          </View>
        </CameraView>
      </View>

      <View style={styles.captureBar}>
        <AppButton
          title="Gallery"
          variant="outline"
          size="md"
          onPress={handlePickFromGallery}
          style={styles.galleryButton}
        />
        <AppButton
          title="Capture"
          variant="primary"
          size="lg"
          loading={isCapturing}
          onPress={handleTakePhoto}
          style={styles.captureButton}
        />
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppHeader
        variant="primary"
        title="Scan Problem"
        subtitle="Snap handwritten or printed math"
        onBackPress={navigation?.goBack ? handleBack : undefined}
      />

      {errorMessage ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorBannerText}>{errorMessage}</Text>
        </View>
      ) : null}

      <View style={styles.body}>
        {capturedImage
          ? renderPreviewState()
          : cameraPermission?.granted
            ? renderCameraState()
            : renderPermissionState()}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  body: {
    flex: 1,
    padding: spacing.md,
  },
  errorBanner: {
    marginHorizontal: spacing.md,
    marginTop: spacing.sm,
    padding: spacing.sm,
    borderRadius: radii.sm,
    backgroundColor: colors.errorLight,
  },
  errorBannerText: {
    color: colors.error,
    fontSize: fonts.size.sm,
    fontWeight: fonts.weight.medium,
    textAlign: 'center',
  },
  permissionCard: {
    marginTop: spacing.lg,
  },
  permissionActions: {
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  cameraSection: {
    flex: 1,
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  cameraContainer: {
    flex: 1,
    borderRadius: radii.lg,
    overflow: 'hidden',
    backgroundColor: '#0F172A',
    ...shadows.md,
  },
  camera: {
    flex: 1,
  },
  cameraOverlay: {
    flex: 1,
    justifyContent: 'space-between',
    padding: spacing.md,
  },
  topControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  overlayPill: {
    paddingVertical: spacing.xxs + 2,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
  },
  overlayPillText: {
    color: colors.textInverse,
    fontSize: fonts.size.xs,
    fontWeight: fonts.weight.bold,
  },
  frameGuide: {
    borderWidth: 2,
    borderColor: colors.accent,
    borderStyle: 'dashed',
    borderRadius: radii.md,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.18)',
  },
  frameHint: {
    color: colors.textInverse,
    fontSize: fonts.size.sm,
    fontWeight: fonts.weight.semibold,
    textAlign: 'center',
  },
  captureBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  galleryButton: {
    flex: 1,
  },
  captureButton: {
    flex: 2,
  },
  previewScroll: {
    flexGrow: 1,
  },
  previewImageWrapper: {
    height: 300,
    borderRadius: radii.md,
    overflow: 'hidden',
    backgroundColor: colors.surfaceAlt,
    marginBottom: spacing.md,
    position: 'relative',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  imageErrorBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
  },
  imageErrorText: {
    ...fonts.presets.subtitle,
    color: colors.error,
    textAlign: 'center',
  },
  recognisingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(30, 41, 59, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
  },
  previewActions: {
    gap: spacing.sm,
  },
  secondaryPreviewRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  secondaryPreviewButton: {
    flex: 1,
  },
});
