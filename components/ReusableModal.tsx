import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { WebView } from 'react-native-webview';

interface ReusableModalProps {
  visible: boolean;
  onClose: () => void;
  mode: 'privacy' | 'feedback'; // Determines which content to display
}

const PRIVACY_POLICY_URL = 'https://sites.google.com/view/nave-privacy';
const FEEDBACK_FORM_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSdUncGXXUtgraRW3EU99ghBRlhWX2fJ-wbpb4L9JKt0XCYpww/viewform?embedded=true';

const ALLOWED_ORIGINS = [
  'https://sites.google.com/*',
  'https://docs.google.com/*',
  'https://accounts.google.com/*',
  'https://*.google.com/*',
  'https://forms.gle/*',
];

const ReusableModal: React.FC<ReusableModalProps> = ({ visible, onClose, mode }) => {
  const [error, setError] = useState<string | null>(null);

  const url = mode === 'privacy' ? PRIVACY_POLICY_URL : FEEDBACK_FORM_URL;

  const handleError = (syntheticEvent: any) => {
    const { nativeEvent } = syntheticEvent;
    setError(`Erro ao carregar a página: ${nativeEvent.description}`);
  };

  return (
    <Modal
      animationType="fade"
      transparent={false} // Ensures full-screen without overlay
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Ionicons name="close" size={24} color="#1e3a8a" />
          </TouchableOpacity>
        </View>
        <View style={styles.webviewContainer}>
          {error ? (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>{error}</Text>
              <Text style={styles.errorText}>Verifique sua conexão com a internet e tente novamente.</Text>
            </View>
          ) : (
            <WebView
              source={{ uri: url }}
              style={styles.webview}
              scalesPageToFit={true}
              javaScriptEnabled={true}
              domStorageEnabled={true}
              startInLoadingState={true}
              originWhitelist={ALLOWED_ORIGINS}
              onError={handleError}
              onNavigationStateChange={(navState) => {
                if (mode === 'feedback' && navState.url.includes('formResponse')) {
                  alert('Feedback enviado com sucesso!');
                  onClose();
                }
              }}
            />
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1, // Ensures full-screen coverage
    backgroundColor: '#ffffff',
    paddingTop: 25, // Space for header with close button
    paddingHorizontal: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'flex-end', // Positions close button on the right
    alignItems: 'center',
  },
  closeButton: {
    padding: 2,
  },
  webviewContainer: {
    flex: 1, // Ensures container takes full available height
    width: '100%',
  },
  webview: {
    flex: 1, // WebView must expand to fill container
    width: '100%',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
    width: '100%',
  },
  errorText: {
    fontSize: 14,
    color: '#dc3545',
    textAlign: 'center',
    marginBottom: 10,
  },
});

export default ReusableModal;
