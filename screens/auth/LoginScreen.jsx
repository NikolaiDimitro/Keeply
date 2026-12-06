import { useLogin } from '../../hooks/useLogin';
import {
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    Text,
    TextInput,
    View,
} from 'react-native';
import { loginStyles as styles } from '../../styles/login';
export default function LoginScreen() {
    const login = useLogin();

    return (
        <KeyboardAvoidingView
            behavior={
                Platform.OS === 'ios'
                    ? 'padding'
                    : Platform.OS === 'android'
                        ? 'height'
                        : undefined
            }
            style={styles.keyboardAvoidingView}
        >
            <View style={styles.screenContent}>
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardDismissMode="on-drag"
                    keyboardShouldPersistTaps="handled"
                    style={styles.scrollView}
                >
                    <View style={styles.card}>
                        <Text style={styles.title}>Добре дошъл!</Text>
                        <Text style={styles.subtitle}>
                            Влез в профила си, за да продължиш.
                        </Text>

                        <Text style={styles.label}>Имейл</Text>
                        <TextInput
                            accessibilityLabel="Имейл"
                            autoCapitalize="none"
                            autoComplete="email"
                            autoCorrect={false}
                            keyboardType="email-address"
                            onChangeText={login.setEmail}
                            placeholder="name@example.com"
                            placeholderTextColor="#8290A5"
                            returnKeyType="next"
                            style={styles.input}
                            textContentType="emailAddress"
                            value={login.email}
                        />

                        <Text style={styles.label}>Парола</Text>
                        <TextInput
                            accessibilityLabel="Парола"
                            autoComplete="current-password"
                            onChangeText={login.setPassword}
                            placeholder="Въведи паролата си"
                            placeholderTextColor="#8290A5"
                            returnKeyType="done"
                            secureTextEntry
                            style={styles.input}
                            textContentType="password"
                            value={login.password}
                        />

                        {login.validMessage ? (
                            <Text style={styles.validationMessage}>{login.validMessage}</Text>
                        ) : null}
                    </View>
                </ScrollView>
                <View style={styles.buttonFooter}>
                    <Pressable
                        accessibilityRole="button"
                        accessibilityState={{ disabled: login.isSubmitting }}
                        disabled={login.isSubmitting}
                        onPress={login.submitLogin}
                        style={[styles.button, login.isSubmitting && styles.buttonDisabled]}
                    >
                        <Text style={styles.buttonText}>
                            {login.isSubmitting ? 'Влизане...' : 'Вход'}
                        </Text>
                    </Pressable>
                </View>
            </View>
        </KeyboardAvoidingView>
    );
}
