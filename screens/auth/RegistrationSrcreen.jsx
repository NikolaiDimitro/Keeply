import {
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Text,
    TextInput,
    View,
    Pressable,
} from 'react-native';
import { registrationStyles as styles } from '../../styles/registration';
import { useRegistration } from '../../hooks/useRegistration';

export default function RegistrationScreen() {
    const registration = useRegistration();

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.keyboardAvoidingView}
        >
            <ScrollView
                ref={registration.scrollViewRef}
                automaticallyAdjustKeyboardInsets={Platform.OS === 'ios'}
                contentContainerStyle={styles.scrollContent}
                keyboardDismissMode="interactive"
                keyboardShouldPersistTaps="handled"
                style={styles.scrollView}
            >
                <View style={styles.card}>
                    <Text style={styles.title}>Създай профил</Text>
                    <Text style={styles.subtitle}>
                        Регистрирай се, за да започнеш да използваш Keeply.
                    </Text>

                    <Text style={styles.label}>Име</Text>
                    <TextInput
                        accessibilityLabel="Име"
                        autoCapitalize="words"
                        autoComplete="name"
                        autoCorrect={false}
                        placeholder="Въведи името си"
                        placeholderTextColor="#8290A5"
                        returnKeyType="next"
                        style={styles.input}
                        textContentType="name"
                        value={registration.displayName}
                        onChangeText={registration.setDisplayName}
                    />

                    <Text style={styles.label}>Имейл</Text>
                    <TextInput
                        accessibilityLabel="Имейл"
                        autoCapitalize="none"
                        autoComplete="email"
                        autoCorrect={false}
                        keyboardType="email-address"
                        placeholder="name@example.com"
                        placeholderTextColor="#8290A5"
                        returnKeyType="next"
                        style={styles.input}
                        textContentType="emailAddress"
                        value={registration.email}
                        onChangeText={registration.setEmail}
                    />

                    <Text style={styles.label}>Парола</Text>
                    <TextInput
                        accessibilityLabel="Парола"
                        autoComplete="new-password"
                        placeholder="Създай парола"
                        placeholderTextColor="#8290A5"
                        returnKeyType="next"
                        secureTextEntry
                        style={styles.input}
                        textContentType="newPassword"
                        value={registration.password}
                        onChangeText={registration.setPassword}
                    />

                    <Text style={styles.label}>Потвърди паролата</Text>
                    <TextInput
                        accessibilityLabel="Потвърди паролата"
                        autoComplete="new-password"
                        placeholder="Въведи паролата отново"
                        placeholderTextColor="#8290A5"
                        returnKeyType="done"
                        onFocus={() => {
                            requestAnimationFrame(() => {
                                registration.scrollViewRef.current?.scrollToEnd({ animated: true });
                            });
                        }}
                        onSubmitEditing={registration.submitRegistration}
                        secureTextEntry
                        style={styles.input}
                        textContentType="newPassword"
                        value={registration.confirmedPassword}
                        onChangeText={registration.setConfirmedPassword}
                    />

                    {registration.validationMessage ? (
                        <Text style={styles.validationMessage}>{registration.validationMessage}</Text>
                    ) : null}

                    <Pressable
                        accessibilityRole="button"
                        accessibilityState={{ disabled: registration.isSubmitting }}
                        disabled={registration.isSubmitting}
                        onPress={registration.submitRegistration}
                        style={[styles.button, registration.isSubmitting && styles.buttonDisabled]}
                    >
                        <Text style={styles.buttonText}>
                            {registration.isSubmitting ? 'Регистриране...' : 'Регистрация'}
                        </Text>
                    </Pressable>

                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}
