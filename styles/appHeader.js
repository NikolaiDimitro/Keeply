import { StyleSheet } from 'react-native';

export const appHeaderStyles = StyleSheet.create({
    headerContainer: {
        alignItems: 'center', alignSelf: 'stretch', backgroundColor: '#172B4D',
        borderRadius: 0, elevation: 6, marginBottom: 16, paddingBottom: 16,
        paddingHorizontal: 18, paddingTop: 30, shadowColor: '#172B4D',
        shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.18, shadowRadius: 14,
    },
    brandRow: { alignItems: 'center', flexDirection: 'row', justifyContent: 'center', width: '100%' },
    brandInfo: { alignItems: 'center', flexDirection: 'row', flexShrink: 1 },
    brandImage: { height: 34, width: 34 },
    brandMark: {
        alignItems: 'center', backgroundColor: '#B9F2D0', borderRadius: 14,
        height: 42, justifyContent: 'center', marginRight: 10, width: 42,
    },
    eyebrow: {
        color: '#B9F2D0', fontSize: 10, fontWeight: '700', letterSpacing: 1.4,
        marginBottom: 3, textAlign: 'left',
    },
    title: {
        color: '#FFFFFF', fontSize: 22, fontWeight: '700', letterSpacing: 0.2,
        textAlign: 'left',
    },
    tagline: {
        color: '#D5DEEC', fontSize: 12, lineHeight: 18,
        marginTop: 8, textAlign: 'center',
    },
});
