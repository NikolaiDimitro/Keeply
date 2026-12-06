import { StyleSheet } from 'react-native';

export const loginStyles = StyleSheet.create({
    keyboardAvoidingView: { flex: 1 },
    screenContent: { flex: 1 },
    scrollView: { flex: 1 },
    scrollContent: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 28 },
    card: { alignSelf: 'center', backgroundColor: '#FFFFFF', borderColor: '#E2E8F0', borderRadius: 20, borderWidth: 1, maxWidth: 440, padding: 24, width: '100%' },
    title: { color: '#172B4D', fontSize: 26, fontWeight: '700', textAlign: 'center' },
    subtitle: { color: '#64748B', fontSize: 15, lineHeight: 22, marginBottom: 28, marginTop: 8, textAlign: 'center' },
    label: { color: '#172B4D', fontSize: 14, fontWeight: '600', marginBottom: 8 },
    input: { backgroundColor: '#F8FAFC', borderColor: '#CBD5E1', borderRadius: 12, borderWidth: 1, color: '#172B4D', fontSize: 16, minHeight: 52, marginBottom: 18, paddingHorizontal: 14 },
    button: { alignItems: 'center', backgroundColor: '#B9F2D0', borderRadius: 12, justifyContent: 'center', minHeight: 52, marginTop: 4 },
    buttonFooter: { alignSelf: 'center', maxWidth: 440, paddingBottom: 16, paddingHorizontal: 24, paddingTop: 8, width: '100%' },
    buttonDisabled: { opacity: 0.6 },
    buttonText: { color: '#172B4D', fontSize: 16, fontWeight: '700' },
    validationMessage: { color: '#B42318', fontSize: 13, marginBottom: 12 },
});
