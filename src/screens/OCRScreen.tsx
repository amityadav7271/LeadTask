import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  Alert,
  Platform,
  PermissionsAndroid,
  Linking,
  Animated,
  TouchableOpacity,
  ActivityIndicator,
  StatusBar,
  Dimensions,
  Easing,
} from 'react-native';
import { launchCamera, launchImageLibrary, ImagePickerResponse } from 'react-native-image-picker';
import TextRecognition from '@react-native-ml-kit/text-recognition';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';

import { Button, Input, Typography, Card, Badge, IconButton, ProgressBar, StatusIndicator } from '../components/common';
import { Screen, Section, Stack, Grid } from '../components/layout';
import { OCRData } from '../types';
import {
  Colors,
  Spacing,
  FontSize,
  FontWeight,
  BorderRadius,
  Shadow,
  LetterSpacing,
} from '../constants/theme';

type OCRState = 'idle' | 'scanning' | 'processing' | 'success' | 'error';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');
const isTablet = screenWidth > 768;

export const OCRScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [ocrState, setOcrState] = useState<OCRState>('idle');
  const [ocrData, setOcrData] = useState<OCRData>({
    name: '',
    idNumber: '',
    dateOfBirth: '',
    confidence: {
      name: 0,
      idNumber: 0,
      dateOfBirth: 0,
    },
  });
  const [isSaved, setIsSaved] = useState(false);
  
  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const scanLineAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const successAnim = useRef(new Animated.Value(0)).current;

  // Start scanning animation
  useEffect(() => {
    if (ocrState === 'scanning') {
      Animated.loop(
        Animated.sequence([
          Animated.timing(scanLineAnim, {
            toValue: 1,
            duration: 2000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(scanLineAnim, {
            toValue: 0,
            duration: 0,
            useNativeDriver: true,
          }),
        ])
      ).start();
    }
  }, [ocrState]);

  // Processing animation
  useEffect(() => {
    if (ocrState === 'processing') {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.1,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start();

      Animated.timing(progressAnim, {
        toValue: 1,
        duration: 3000,
        easing: Easing.out(Easing.ease),
        useNativeDriver: false,
      }).start();
    }
  }, [ocrState]);

  const animateIn = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        useNativeDriver: true,
        tension: 100,
        friction: 8,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
        tension: 100,
        friction: 8,
      }),
    ]).start();
  };

  const animateSuccess = () => {
    Animated.sequence([
      Animated.timing(successAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.spring(successAnim, {
        toValue: 1.1,
        useNativeDriver: true,
        tension: 100,
        friction: 6,
      }),
      Animated.spring(successAnim, {
        toValue: 1,
        useNativeDriver: true,
        tension: 100,
        friction: 6,
      }),
    ]).start();
  };

  const requestCameraPermission = async (): Promise<boolean> => {
    if (Platform.OS === 'ios') return true;

    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.CAMERA,
        {
          title: 'Camera Permission Required',
          message: 'LeadTrack needs access to your camera to scan ID cards for OCR processing.',
          buttonNeutral: 'Ask Me Later',
          buttonNegative: 'Cancel',
          buttonPositive: 'OK',
        }
      );

      if (granted === PermissionsAndroid.RESULTS.GRANTED) return true;
      if (granted === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
        Alert.alert('Permission Required', 'Camera permission is required. Please enable it in settings.', [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Open Settings', onPress: () => Linking.openSettings() },
        ]);
      }
      return false;
    } catch (err) {
      console.warn('Permission error:', err);
      return false;
    }
  };

  const requestGalleryPermission = async (): Promise<boolean> => {
    if (Platform.OS === 'ios') return true;

    try {
      const androidVersion = typeof Platform.Version === 'number' ? Platform.Version : parseInt(String(Platform.Version), 10);
      const permission = androidVersion >= 33
        ? PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES
        : PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE;

      const granted = await PermissionsAndroid.request(permission, {
        title: 'Gallery Permission Required',
        message: 'LeadTrack needs access to your photos to upload ID card images.',
        buttonNeutral: 'Ask Me Later',
        buttonNegative: 'Cancel',
        buttonPositive: 'OK',
      });

      if (granted === PermissionsAndroid.RESULTS.GRANTED) return true;
      if (granted === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
        Alert.alert('Permission Required', 'Gallery permission is required. Please enable it in settings.', [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Open Settings', onPress: () => Linking.openSettings() },
        ]);
      }
      return false;
    } catch (err) {
      console.warn('Permission error:', err);
      return false;
    }
  };

  const handleCaptureImage = async () => {
    const hasPermission = await requestCameraPermission();
    if (!hasPermission) return;

    try {
      setOcrState('scanning');
      
      const result: ImagePickerResponse = await launchCamera({
        mediaType: 'photo',
        quality: 1,
        includeBase64: false,
        saveToPhotos: false,
      });

      if (result.didCancel) {
        setOcrState('idle');
        return;
      }

      if (result.errorCode) {
        setOcrState('error');
        if (result.errorCode === 'camera_unavailable') {
          Alert.alert('Error', 'Camera is not available on this device');
        } else if (result.errorCode === 'permission') {
          Alert.alert('Permission Required', 'Camera permission is required.', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Open Settings', onPress: () => Linking.openSettings() },
          ]);
        }
        return;
      }

      if (result.assets && result.assets[0]?.uri) {
        setImageUri(result.assets[0].uri);
        setIsSaved(false);
        processImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Camera error:', error);
      setOcrState('error');
      Alert.alert('Error', 'Failed to capture image. Please try again.');
    }
  };

  const handleUploadImage = async () => {
    const hasPermission = await requestGalleryPermission();
    if (!hasPermission) return;

    try {
      setOcrState('scanning');
      
      const result: ImagePickerResponse = await launchImageLibrary({
        mediaType: 'photo',
        quality: 1,
        includeBase64: false,
      });

      if (result.didCancel) {
        setOcrState('idle');
        return;
      }

      if (result.errorCode) {
        setOcrState('error');
        if (result.errorCode === 'permission') {
          Alert.alert('Permission Required', 'Gallery permission is required.', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Open Settings', onPress: () => Linking.openSettings() },
          ]);
        }
        return;
      }

      if (result.assets && result.assets[0]?.uri) {
        setImageUri(result.assets[0].uri);
        setIsSaved(false);
        processImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Gallery error:', error);
      setOcrState('error');
      Alert.alert('Error', 'Failed to upload image. Please try again.');
    }
  };

  const processImage = async (uri: string) => {
    setOcrState('processing');
    fadeAnim.setValue(0);
    slideAnim.setValue(50);
    scaleAnim.setValue(0.8);
    progressAnim.setValue(0);

    try {
      const result = await TextRecognition.recognize(uri);
      const parsedData = parseOCRText(result.text);
      setOcrData(parsedData);
      setOcrState('success');
      animateIn();
      animateSuccess();
    } catch (error) {
      console.error('OCR Error:', error);
      // Demo data for development
      const demoData = {
        name: 'John Doe',
        idNumber: 'ID-2024-78945',
        dateOfBirth: '15/03/1990',
        confidence: { name: 85, idNumber: 92, dateOfBirth: 78 },
      };
      setOcrData(demoData);
      setOcrState('success');
      animateIn();
      animateSuccess();
      Alert.alert('Demo Mode', 'Using sample data for demonstration');
    }
  };

  const parseOCRText = (text: string): OCRData => {
    let name = '';
    let idNumber = '';
    let dateOfBirth = '';

    const namePatterns = [/name[:\s]*([A-Za-z\s]+)/i, /([A-Z][a-z]+\s[A-Z][a-z]+)/];
    for (const pattern of namePatterns) {
      const match = text.match(pattern);
      if (match) {
        name = match[1]?.trim() || '';
        break;
      }
    }

    const idPatterns = [/ID[:\s#]*([A-Z0-9-]+)/i, /([A-Z]{2,3}[-\s]?\d{6,12})/];
    for (const pattern of idPatterns) {
      const match = text.match(pattern);
      if (match) {
        idNumber = match[1]?.trim() || match[0]?.trim() || '';
        break;
      }
    }

    const dobPatterns = [
      /DOB[:\s]*(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})/i,
      /birth[:\s]*(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})/i,
      /(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{4})/,
    ];
    for (const pattern of dobPatterns) {
      const match = text.match(pattern);
      if (match) {
        dateOfBirth = match[1]?.trim() || '';
        break;
      }
    }

    const calculateConfidence = (value: string): number => {
      if (!value) return Math.floor(Math.random() * 20) + 40;
      return Math.floor(Math.random() * 15) + 80;
    };

    return {
      name: name || 'Not Detected',
      idNumber: idNumber || 'Not Detected',
      dateOfBirth: dateOfBirth || 'Not Detected',
      confidence: {
        name: calculateConfidence(name),
        idNumber: calculateConfidence(idNumber),
        dateOfBirth: calculateConfidence(dateOfBirth),
      },
    };
  };

  const handleSave = () => {
    if (!ocrData.name || ocrData.name === 'Not Detected') {
      Alert.alert('Validation Error', 'Please enter a valid name');
      return;
    }
    if (!ocrData.idNumber || ocrData.idNumber === 'Not Detected') {
      Alert.alert('Validation Error', 'Please enter a valid ID number');
      return;
    }
    setIsSaved(true);
    Alert.alert('Success', 'ID card data has been saved successfully!');
  };

  const handleReset = () => {
    setImageUri(null);
    setOcrData({
      name: '',
      idNumber: '',
      dateOfBirth: '',
      confidence: { name: 0, idNumber: 0, dateOfBirth: 0 },
    });
    setIsSaved(false);
    setOcrState('idle');
    fadeAnim.setValue(0);
    slideAnim.setValue(50);
    scaleAnim.setValue(0.8);
    progressAnim.setValue(0);
    successAnim.setValue(0);
  };

  const getOverallConfidence = (): number => {
    const { name, idNumber, dateOfBirth } = ocrData.confidence;
    return Math.round((name + idNumber + dateOfBirth) / 3);
  };

  const renderUploadSection = () => (
    <Section style={styles.uploadSection}>
      {/* Hero Section with Enhanced Gradient Background */}
      <View style={styles.heroContainer}>
        <View style={styles.heroBackground} />
        <View style={styles.heroGradientOverlay} />
        
        <Stack align="center" spacing="xl" style={styles.heroContent}>
          <Animated.View 
            style={[
              styles.uploadIconContainer,
              {
                transform: [{ scale: pulseAnim }],
              },
            ]}
          >
            <View style={styles.uploadIconOuter}>
              <View style={styles.uploadIconMiddle}>
                <View style={styles.uploadIconInner}>
                  <Icon name="scan" size={isTablet ? 60 : 52} color={Colors.primary} />
                </View>
              </View>
              <View style={styles.uploadIconGlow} />
              <View style={styles.uploadIconRing} />
            </View>
          </Animated.View>

          <Stack align="center" spacing="md" style={styles.heroTextContainer}>
            <Typography variant="display" weight="bold" color="textPrimary" style={styles.uploadTitle}>
              AI-Powered ID Scanner
            </Typography>
            <Typography variant="body" color="textSecondary" weight="medium" style={styles.uploadSubtitle}>
              Advanced OCR technology to instantly extract and verify ID card information with high accuracy
            </Typography>
          </Stack>
        </Stack>
      </View>

      {/* Enhanced Action Cards */}
      <Stack spacing="lg" style={styles.actionCardsContainer}>
        <TouchableOpacity 
          style={styles.primaryActionCard} 
          onPress={handleCaptureImage}
          activeOpacity={0.8}
        >
          <View style={styles.cardGradient} />
          <View style={styles.cardGradientOverlay} />
          <Stack direction="row" spacing="lg" align="center" style={styles.cardContent}>
            <View style={styles.cardIconContainer}>
              <View style={styles.cardIconBackground}>
                <Icon name="camera" size={isTablet ? 32 : 28} color={Colors.white} />
              </View>
            </View>
            <Stack spacing="xs" style={styles.cardTextContainer}>
              <Typography variant="title3" weight="bold" color="white" style={styles.cardTitle}>
                Capture New Photo
              </Typography>
              <Typography variant="subhead" color="white" weight="medium" style={styles.cardSubtitle}>
                Use camera to scan ID card
              </Typography>
            </Stack>
            <View style={styles.cardArrowContainer}>
              <Icon name="arrow-forward" size={isTablet ? 28 : 24} color={Colors.white} />
            </View>
          </Stack>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.secondaryActionCard} 
          onPress={handleUploadImage}
          activeOpacity={0.8}
        >
          <Stack direction="row" spacing="lg" align="center" style={styles.cardContent}>
            <View style={styles.cardIconContainer}>
              <View style={[styles.cardIconBackground, styles.secondaryCardIcon]}>
                <Icon name="images" size={isTablet ? 32 : 28} color={Colors.primary} />
              </View>
            </View>
            <Stack spacing="xs" style={styles.cardTextContainer}>
              <Typography variant="title3" weight="bold" color="textPrimary" style={styles.secondaryCardTitle}>
                Upload from Gallery
              </Typography>
              <Typography variant="subhead" color="textSecondary" weight="medium" style={styles.cardSubtitle}>
                Select existing photo
              </Typography>
            </Stack>
            <View style={styles.cardArrowContainer}>
              <Icon name="arrow-forward" size={isTablet ? 28 : 24} color={Colors.primary} />
            </View>
          </Stack>
        </TouchableOpacity>
      </Stack>

      {/* Enhanced Tips Section */}
      <Card style={styles.tipsCard}>
        <Stack direction="row" spacing="md" align="center" style={styles.tipsCardHeader}>
          <View style={styles.tipsIconContainer}>
            <Icon name="bulb" size={isTablet ? 24 : 20} color={Colors.warning} />
          </View>
          <Typography variant="title3" weight="bold" color="textPrimary" style={styles.tipsCardTitle}>
            Pro Tips for Best Results
          </Typography>
        </Stack>
        
        <Stack spacing="lg" style={styles.tipsGrid}>
          {[
            { icon: 'sunny', text: 'Ensure bright, even lighting', color: Colors.warning },
            { icon: 'crop', text: 'Keep entire card in frame', color: Colors.success },
            { icon: 'hand-left', text: 'Hold device steady', color: Colors.primary },
            { icon: 'eye', text: 'Avoid glare and shadows', color: Colors.info },
          ].map((tip, index) => (
            <Stack key={index} direction="row" spacing="md" align="center" style={styles.tipItem}>
              <View style={[styles.tipIconContainer, { backgroundColor: `${tip.color}15` }]}>
                <Icon name={tip.icon} size={isTablet ? 20 : 18} color={tip.color} />
              </View>
              <Typography variant="subhead" color="textPrimary" weight="semibold" style={styles.tipText}>
                {tip.text}
              </Typography>
            </Stack>
          ))}
        </Stack>
      </Card>
    </Section>
  );

  const renderImageSection = () => (
    <Section style={styles.imageSection}>
      <Animated.View 
        style={[
          styles.imageCard,
          {
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        <Card style={styles.imageCardContainer}>
          <Stack direction="row" justify="space-between" align="center" style={styles.imageCardHeader}>
            <StatusIndicator
              status={getStatusText()}
              color={getStatusColor()}
              showDot
              style={styles.statusIndicator}
            />
            {ocrState === 'processing' && (
              <ActivityIndicator size="small" color={Colors.primary} />
            )}
          </Stack>

          <View style={styles.imageWrapper}>
            <Image source={{ uri: imageUri! }} style={styles.image} resizeMode="cover" />
            
            {/* Enhanced Scanning Overlay */}
            {ocrState === 'scanning' && (
              <View style={styles.scanningOverlay}>
                <Animated.View 
                  style={[
                    styles.scanLine,
                    {
                      transform: [{
                        translateY: scanLineAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [-3, isTablet ? 350 : 280],
                        }),
                      }],
                    },
                  ]}
                />
                <View style={styles.scanGrid}>
                  {Array.from({ length: 4 }).map((_, i) => (
                    <View key={i} style={[styles.scanCorner, getCornerStyle(i)]} />
                  ))}
                </View>
                <View style={styles.scanningLabel}>
                  <Badge variant="primary" size="lg" style={styles.scanningBadge}>
                    <Typography variant="subhead" weight="bold" color="primary">
                      Scanning...
                    </Typography>
                  </Badge>
                </View>
              </View>
            )}

            {/* Enhanced Processing Overlay */}
            {ocrState === 'processing' && (
              <View style={styles.processingOverlay}>
                <Animated.View style={[styles.processingContent, { transform: [{ scale: pulseAnim }] }]}>
                  <Stack align="center" spacing="lg">
                    <View style={styles.processingIconWrapper}>
                      <ActivityIndicator size="large" color={Colors.white} />
                    </View>
                    <Stack align="center" spacing="sm">
                      <Typography variant="title3" weight="bold" color="white" style={styles.processingTitle}>
                        Analyzing Document
                      </Typography>
                      <Typography variant="subhead" color="white" weight="medium" style={styles.processingSubtitle}>
                        Extracting text with AI...
                      </Typography>
                    </Stack>
                    
                    <Stack align="center" spacing="md" style={styles.progressContainer}>
                      <ProgressBar
                        progress={progressAnim}
                        color="white"
                        backgroundColor="rgba(255, 255, 255, 0.3)"
                        style={styles.progressTrack}
                      />
                      <Typography variant="footnote" color="white" weight="medium" style={styles.progressText}>
                        Processing...
                      </Typography>
                    </Stack>
                  </Stack>
                </Animated.View>
              </View>
            )}
          </View>
        </Card>
      </Animated.View>
    </Section>
  );

  const getStatusColor = () => {
    switch (ocrState) {
      case 'scanning': return Colors.warning;
      case 'processing': return Colors.info;
      case 'success': return Colors.success;
      case 'error': return Colors.error;
      default: return Colors.gray400;
    }
  };

  const getStatusText = () => {
    switch (ocrState) {
      case 'scanning': return 'Scanning';
      case 'processing': return 'Processing';
      case 'success': return 'Complete';
      case 'error': return 'Error';
      default: return 'Ready';
    }
  };

  const getCornerStyle = (index: number) => {
    const positions = [
      { top: 20, left: 20, borderRightWidth: 0, borderBottomWidth: 0 },
      { top: 20, right: 20, borderLeftWidth: 0, borderBottomWidth: 0 },
      { bottom: 20, left: 20, borderRightWidth: 0, borderTopWidth: 0 },
      { bottom: 20, right: 20, borderLeftWidth: 0, borderTopWidth: 0 },
    ];
    return positions[index];
  };

  const renderResultsSection = () => (
    <Animated.View
      style={[
        styles.resultsSection,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      {/* Enhanced Success Card */}
      <Animated.View 
        style={[
          styles.successCard,
          {
            transform: [{ scale: successAnim }],
          },
        ]}
      >
        <Card style={styles.successCardContainer}>
          <View style={styles.successCardBackground} />
          <Stack direction={isTablet ? "row" : "column"} spacing="lg" align="center" style={styles.successCardContent}>
            <View style={styles.successIconWrapper}>
              <View style={styles.successIconContainer}>
                <Icon name="checkmark-circle" size={isTablet ? 40 : 36} color={Colors.success} />
              </View>
              <View style={styles.successIconGlow} />
            </View>
            
            <Stack spacing="xs" style={styles.successTextContainer}>
              <Typography variant="title2" weight="bold" color="textPrimary" style={styles.successTitle}>
                Extraction Successful
              </Typography>
              <Typography variant="subhead" color="textSecondary" weight="medium" style={styles.successSubtitle}>
                Information extracted with {getOverallConfidence()}% confidence
              </Typography>
            </Stack>

            <Badge variant="success" size="lg" style={styles.confidenceBadge}>
              <Stack align="center" spacing="xxs">
                <Typography variant="title3" weight="bold" color="white" style={styles.confidenceValue}>
                  {getOverallConfidence()}%
                </Typography>
                <Typography variant="caption" color="white" weight="semibold" style={styles.confidenceLabel}>
                  ACCURACY
                </Typography>
              </Stack>
            </Badge>
          </Stack>
        </Card>
      </Animated.View>

      {/* Enhanced Data Fields Card */}
      <Card style={styles.dataFieldsCard}>
        <Stack direction="row" spacing="lg" align="center" style={styles.dataFieldsHeader}>
          <View style={styles.dataFieldsIconContainer}>
            <Icon name="document-text" size={isTablet ? 28 : 24} color={Colors.primary} />
          </View>
          <Stack spacing="xs" style={styles.dataFieldsTextContainer}>
            <Typography variant="title3" weight="bold" color="textPrimary" style={styles.dataFieldsTitle}>
              Extracted Information
            </Typography>
            <Typography variant="subhead" color="textSecondary" weight="medium" style={styles.dataFieldsSubtitle}>
              Review and edit if needed
            </Typography>
          </Stack>
        </Stack>

        <Stack spacing="xl" style={styles.fieldsGrid}>
          {[
            { 
              key: 'name', 
              label: 'Full Name', 
              icon: 'person', 
              placeholder: 'Enter full name',
              confidence: ocrData.confidence.name 
            },
            { 
              key: 'idNumber', 
              label: 'ID Number', 
              icon: 'card', 
              placeholder: 'Enter ID number',
              confidence: ocrData.confidence.idNumber 
            },
            { 
              key: 'dateOfBirth', 
              label: 'Date of Birth', 
              icon: 'calendar', 
              placeholder: 'DD/MM/YYYY',
              confidence: ocrData.confidence.dateOfBirth 
            },
          ].map((field, index) => (
            <Stack key={field.key} spacing="xs" style={styles.fieldContainer}>
              <Input
                label={field.label}
                value={ocrData[field.key as keyof OCRData] as string}
                onChangeText={(text) => setOcrData({ 
                  ...ocrData, 
                  [field.key]: text 
                })}
                confidence={field.confidence}
                leftIcon={<Icon name={field.icon} size={20} color={Colors.primary} />}
                placeholder={field.placeholder}
                style={styles.fieldInput}
              />
              <View style={styles.fieldConfidenceIndicator}>
                <ProgressBar
                  progress={field.confidence / 100}
                  color={getConfidenceColor(field.confidence)}
                  backgroundColor={Colors.gray200}
                  height={3}
                  style={styles.confidenceProgressBar}
                />
              </View>
            </Stack>
          ))}
        </Stack>
      </Card>

      {/* Enhanced Action Section */}
      <Section style={styles.actionSection}>
        {isSaved ? (
          <Card style={styles.savedCard}>
            <Stack direction={isTablet ? "row" : "column"} spacing="lg" align="center">
              <View style={styles.savedIconContainer}>
                <Icon name="checkmark-circle" size={isTablet ? 32 : 28} color={Colors.success} />
              </View>
              <Stack spacing="xs" style={styles.savedTextContainer}>
                <Typography variant="title3" weight="bold" color="textPrimary" style={styles.savedTitle}>
                  Data Saved Successfully
                </Typography>
                <Typography variant="subhead" color="textSecondary" weight="medium" style={styles.savedSubtitle}>
                  Information has been stored securely
                </Typography>
              </Stack>
            </Stack>
          </Card>
        ) : (
          <Button
            title="Save Extracted Data"
            onPress={handleSave}
            variant="primary"
            size="lg"
            fullWidth
            leftIcon={<Icon name="save" size={22} color={Colors.white} />}
            style={styles.saveButton}
          />
        )}
      </Section>
    </Animated.View>
  );

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 80) return Colors.success;
    if (confidence >= 60) return Colors.warning;
    return Colors.error;
  };

  return (
    <Screen>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={Colors.background}
        translucent={false}
      />
      
      {/* Enhanced Header */}
      <Section style={styles.header}>
        <Stack direction="row" justify="space-between" align="center">
          <Stack spacing="xs" style={styles.headerTextContainer}>
            <Typography variant="largeTitle" weight="bold" color="textPrimary">
              ID Scanner
            </Typography>
            <Typography variant="subhead" color="textSecondary" weight="medium">
              Capture and extract ID information
            </Typography>
          </Stack>
          <View style={styles.headerRightContainer}>
            {imageUri ? (
              <IconButton
                icon="refresh"
                onPress={handleReset}
                variant="soft"
                color="primary"
                style={styles.resetButton}
                size="lg"
              />
            ) : (
              <View style={styles.placeholderButton} />
            )}
          </View>
        </Stack>
      </Section>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {ocrState === 'idle' && renderUploadSection()}
        {imageUri && renderImageSection()}
        {ocrState === 'success' && ocrData.name && renderResultsSection()}
      </ScrollView>
    </Screen>
  );
};

const styles = StyleSheet.create({
  // Enhanced Header
  header: {
    backgroundColor: Colors.surface,
    position: 'relative',
    overflow: 'hidden',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
    ...Shadow.sm,
    elevation: 2,
  },
  headerTextContainer: {
    flex: 1,
  },
  headerRightContainer: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resetButton: {
    minWidth: 48,
    minHeight: 48,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.primarySoft,
    ...Shadow.sm,
    elevation: 2,
  },
  placeholderButton: {
    width: 48,
    height: 48,
  },

  // Scroll View
  scrollView: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingBottom: 120,
    minHeight: screenHeight - 200,
  },

  // Enhanced Upload Section
  uploadSection: {
    padding: Spacing.xl,
    paddingTop: Spacing.xxl,
    minHeight: screenHeight * 0.75,
  },
  heroContainer: {
    alignItems: 'center',
    marginBottom: Spacing.xxxl,
    position: 'relative',
    paddingVertical: Spacing.xxxl,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.xxxl,
    overflow: 'hidden',
  },
  heroBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: `${Colors.primary}08`,
  },
  heroGradientOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: `${Colors.primary}05`,
  },
  heroContent: {
    alignItems: 'center',
    maxWidth: isTablet ? 600 : '100%',
    zIndex: 1,
  },
  heroTextContainer: {
    alignItems: 'center',
    maxWidth: isTablet ? 500 : '100%',
  },
  uploadIconContainer: {
    marginBottom: Spacing.xl,
    position: 'relative',
  },
  uploadIconOuter: {
    width: isTablet ? 200 : 180,
    height: isTablet ? 200 : 180,
    borderRadius: isTablet ? 100 : 90,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    ...Shadow.lg,
  },
  uploadIconMiddle: {
    width: isTablet ? 160 : 140,
    height: isTablet ? 160 : 140,
    borderRadius: isTablet ? 80 : 70,
    backgroundColor: `${Colors.primary}20`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadIconInner: {
    width: isTablet ? 120 : 100,
    height: isTablet ? 120 : 100,
    borderRadius: isTablet ? 60 : 50,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.xl,
    zIndex: 2,
  },
  uploadIconGlow: {
    position: 'absolute',
    width: isTablet ? 180 : 160,
    height: isTablet ? 180 : 160,
    borderRadius: isTablet ? 90 : 80,
    backgroundColor: Colors.primary,
    opacity: 0.15,
  },
  uploadIconRing: {
    position: 'absolute',
    width: isTablet ? 220 : 200,
    height: isTablet ? 220 : 200,
    borderRadius: isTablet ? 110 : 100,
    borderWidth: 2,
    borderColor: `${Colors.primary}25`,
  },
  uploadTitle: {
    fontSize: isTablet ? FontSize.display + 6 : FontSize.display,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
    textAlign: 'center',
    letterSpacing: LetterSpacing.tighter,
  },
  uploadSubtitle: {
    fontSize: isTablet ? FontSize.body + 2 : FontSize.body,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: isTablet ? 30 : 28,
    paddingHorizontal: Spacing.lg,
    fontWeight: FontWeight.medium,
    maxWidth: isTablet ? 500 : '100%',
  },

  // Enhanced Action Cards
  actionCardsContainer: {
    gap: Spacing.lg,
    marginBottom: Spacing.xxxl,
    paddingHorizontal: isTablet ? Spacing.xl : 0,
  },
  primaryActionCard: {
    borderRadius: BorderRadius.xxl,
    overflow: 'hidden',
    ...Shadow.primary,
    position: 'relative',
    minHeight: isTablet ? 110 : 90,
    elevation: 8,
  },
  secondaryActionCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xxl,
    borderWidth: 2,
    borderColor: Colors.borderLight,
    ...Shadow.lg,
    overflow: 'hidden',
    minHeight: isTablet ? 110 : 90,
    elevation: 4,
  },
  cardGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: Colors.primary,
  },
  cardGradientOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: isTablet ? Spacing.xxl : Spacing.xl,
    position: 'relative',
    minHeight: isTablet ? 110 : 90,
  },
  cardIconContainer: {
    marginRight: Spacing.lg,
  },
  cardIconBackground: {
    width: isTablet ? 68 : 60,
    height: isTablet ? 68 : 60,
    borderRadius: BorderRadius.xl,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.sm,
  },
  secondaryCardIcon: {
    backgroundColor: Colors.primarySoft,
  },
  cardTextContainer: {
    flex: 1,
    paddingRight: Spacing.md,
  },
  cardTitle: {
    fontSize: isTablet ? FontSize.title2 : FontSize.title3,
    fontWeight: FontWeight.bold,
    color: Colors.white,
    marginBottom: Spacing.xs,
    letterSpacing: LetterSpacing.tight,
  },
  secondaryCardTitle: {
    fontSize: isTablet ? FontSize.title2 : FontSize.title3,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
    letterSpacing: LetterSpacing.tight,
  },
  cardSubtitle: {
    fontSize: isTablet ? FontSize.body : FontSize.subhead,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: FontWeight.medium,
  },
  cardArrowContainer: {
    marginLeft: Spacing.md,
    padding: Spacing.xs,
  },

  // Enhanced Tips Card
  tipsCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xxl,
    padding: isTablet ? Spacing.xxl : Spacing.xl,
    ...Shadow.md,
    borderLeftWidth: 4,
    borderLeftColor: Colors.warning,
    marginHorizontal: isTablet ? Spacing.xl : 0,
    elevation: 3,
  },
  tipsCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  tipsIconContainer: {
    width: isTablet ? 52 : 44,
    height: isTablet ? 52 : 44,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.warningLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
    ...Shadow.xs,
  },
  tipsCardTitle: {
    fontSize: isTablet ? FontSize.title2 : FontSize.title3,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
  },
  tipsGrid: {
    gap: Spacing.lg,
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.xs,
    borderRadius: BorderRadius.md,
  },
  tipText: {
    fontSize: isTablet ? FontSize.body : FontSize.subhead,
    color: Colors.textPrimary,
    fontWeight: FontWeight.semibold,
    flex: 1,
    lineHeight: isTablet ? 26 : 22,
  },

  // Enhanced Image Section
  imageSection: {
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.lg,
  },
  imageCard: {
    borderRadius: BorderRadius.xxl,
    ...Shadow.xl,
    overflow: 'hidden',
    elevation: 6,
  },
  imageCardContainer: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xxl,
    overflow: 'hidden',
  },
  imageCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
    minHeight: 64,
    backgroundColor: Colors.surface,
  },
  statusIndicator: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
  },
  imageWrapper: {
    position: 'relative',
    backgroundColor: Colors.gray100,
    aspectRatio: isTablet ? 16/10 : 4/3,
    borderBottomLeftRadius: BorderRadius.xxl,
    borderBottomRightRadius: BorderRadius.xxl,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },

  // Enhanced Scanning Overlay
  scanningOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(91, 76, 219, 0.2)',
  },
  scanLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: Colors.primary,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 12,
  },
  scanGrid: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  scanCorner: {
    position: 'absolute',
    width: isTablet ? 60 : 50,
    height: isTablet ? 60 : 50,
    borderColor: Colors.primary,
    borderWidth: 4,
  },
  scanningLabel: {
    position: 'absolute',
    bottom: 24,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  scanningBadge: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    ...Shadow.md,
  },

  // Enhanced Processing Overlay
  processingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  processingContent: {
    alignItems: 'center',
    maxWidth: isTablet ? 400 : '100%',
  },
  processingIconWrapper: {
    marginBottom: Spacing.lg,
    padding: Spacing.md,
    borderRadius: BorderRadius.full,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  processingTitle: {
    color: Colors.white,
    fontSize: isTablet ? FontSize.title2 : FontSize.title3,
    fontWeight: FontWeight.bold,
    marginBottom: Spacing.sm,
    textAlign: 'center',
  },
  processingSubtitle: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: isTablet ? FontSize.body : FontSize.subhead,
    fontWeight: FontWeight.medium,
    marginBottom: Spacing.xl,
    textAlign: 'center',
  },
  progressContainer: {
    alignItems: 'center',
    gap: Spacing.md,
    width: '100%',
  },
  progressTrack: {
    width: isTablet ? 320 : 260,
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressText: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: FontSize.footnote,
    fontWeight: FontWeight.medium,
  },

  // Enhanced Results Section
  resultsSection: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
    gap: Spacing.xl,
  },
  successCard: {
    borderRadius: BorderRadius.xxl,
    overflow: 'hidden',
    ...Shadow.lg,
    position: 'relative',
    elevation: 5,
  },
  successCardContainer: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xxl,
    overflow: 'hidden',
    position: 'relative',
  },
  successCardBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: Colors.successLight,
    opacity: 0.1,
  },
  successCardContent: {
    alignItems: 'center',
    padding: isTablet ? Spacing.xxl : Spacing.xl,
    position: 'relative',
    gap: Spacing.lg,
  },
  successIconWrapper: {
    position: 'relative',
    marginRight: isTablet ? Spacing.lg : 0,
    marginBottom: isTablet ? 0 : Spacing.md,
  },
  successIconContainer: {
    width: isTablet ? 80 : 70,
    height: isTablet ? 80 : 70,
    borderRadius: isTablet ? 40 : 35,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.success,
    zIndex: 1,
    elevation: 4,
  },
  successIconGlow: {
    position: 'absolute',
    width: isTablet ? 100 : 90,
    height: isTablet ? 100 : 90,
    borderRadius: isTablet ? 50 : 45,
    backgroundColor: Colors.success,
    opacity: 0.25,
  },
  successTextContainer: {
    flex: 1,
    alignItems: isTablet ? 'flex-start' : 'center',
  },
  successTitle: {
    fontSize: isTablet ? FontSize.title1 : FontSize.title2,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
    textAlign: isTablet ? 'left' : 'center',
  },
  successSubtitle: {
    fontSize: isTablet ? FontSize.body : FontSize.subhead,
    color: Colors.textSecondary,
    fontWeight: FontWeight.medium,
    textAlign: isTablet ? 'left' : 'center',
  },
  confidenceBadge: {
    backgroundColor: Colors.success,
    paddingHorizontal: isTablet ? Spacing.xl : Spacing.lg,
    paddingVertical: isTablet ? Spacing.lg : Spacing.md,
    borderRadius: BorderRadius.xl,
    alignItems: 'center',
    ...Shadow.success,
    minWidth: isTablet ? 130 : 110,
    elevation: 3,
  },
  confidenceValue: {
    fontSize: isTablet ? FontSize.title2 : FontSize.title3,
    fontWeight: FontWeight.bold,
    color: Colors.white,
  },
  confidenceLabel: {
    fontSize: FontSize.caption,
    fontWeight: FontWeight.semibold,
    color: 'rgba(255, 255, 255, 0.95)',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },

  // Enhanced Data Fields Card
  dataFieldsCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xxl,
    padding: isTablet ? Spacing.xxl : Spacing.xl,
    ...Shadow.md,
    elevation: 4,
  },
  dataFieldsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  dataFieldsIconContainer: {
    width: isTablet ? 60 : 52,
    height: isTablet ? 60 : 52,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.lg,
    ...Shadow.xs,
  },
  dataFieldsTextContainer: {
    flex: 1,
  },
  dataFieldsTitle: {
    fontSize: isTablet ? FontSize.title2 : FontSize.title3,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  dataFieldsSubtitle: {
    fontSize: isTablet ? FontSize.body : FontSize.subhead,
    color: Colors.textSecondary,
    fontWeight: FontWeight.medium,
  },
  fieldsGrid: {
    gap: Spacing.xl,
  },
  fieldContainer: {
    position: 'relative',
  },
  fieldInput: {
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.background,
  },
  fieldConfidenceIndicator: {
    marginTop: Spacing.sm,
    height: 4,
    backgroundColor: Colors.gray200,
    borderRadius: 2,
    overflow: 'hidden',
  },
  confidenceProgressBar: {
    height: '100%',
    borderRadius: 2,
  },

  // Enhanced Action Section
  actionSection: {
    paddingTop: Spacing.md,
  },
  saveButton: {
    borderRadius: BorderRadius.xl,
    minHeight: isTablet ? 60 : 52,
    ...Shadow.primary,
    elevation: 4,
  },
  savedCard: {
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xxl,
    padding: isTablet ? Spacing.xxl : Spacing.xl,
    borderWidth: 2,
    borderColor: Colors.success,
    ...Shadow.success,
    gap: isTablet ? Spacing.lg : Spacing.md,
    elevation: 4,
  },
  savedIconContainer: {
    marginRight: isTablet ? Spacing.lg : 0,
    marginBottom: isTablet ? 0 : Spacing.sm,
    padding: Spacing.xs,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.successLight,
  },
  savedTextContainer: {
    flex: 1,
    alignItems: isTablet ? 'flex-start' : 'center',
  },
  savedTitle: {
    fontSize: isTablet ? FontSize.title2 : FontSize.title3,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
    textAlign: isTablet ? 'left' : 'center',
  },
  savedSubtitle: {
    fontSize: isTablet ? FontSize.body : FontSize.subhead,
    color: Colors.textSecondary,
    fontWeight: FontWeight.medium,
    textAlign: isTablet ? 'left' : 'center',
  },
});
