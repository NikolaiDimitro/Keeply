import {
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Text,
    TextInput,
    View,
    Pressable,
} from 'react-native';
import { registrationStyles as styles } from '../../styles/components';
import { useEffect, useRef, useState } from 'react';
import requestApi from '../../services/authRequester.js'

const registrationErrorMessages = {
    'auth/email-already-in-use': 'Този имейл вече е регистриран.',
    'auth/invalid-email': 'Имейлът не е валиден.',
    'auth/weak-password': 'Паролата е твърде слаба.',
    'auth/network-request-failed': 'Проблем с интернет връзката. Опитай отново.',
}

function getRegistrationErrorMessage(error) {

    let code = error && typeof error === 'object' ? error.code : undefined;

    return registrationErrorMessages[code] ?? 'Регистрацията не беше успешна. Моля, опитайте отново.';
}

export default function RegistrationScreen() {

    const [displayName, setDisplayName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmedPassword, setConfirmedPassword] = useState('');
    const [validationMessage, setValidationMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const scrollViewRef = useRef(null);
    const validationTimerRef = useRef(null);

    function showRegistrationError(message) {

        if (validationTimerRef.current) {
            clearTimeout(validationTimerRef.current);
        }

        setValidationMessage(message);
        validationTimerRef.current = setTimeout(() => {
            setValidationMessage('');
            validationTimerRef.current = null;
        }, 5000);

    }

    useEffect(() => {
        return () => {
            if (validationTimerRef.current) {
                clearTimeout(validationTimerRef.current);
            }
        };
    }, []);

    async function submitRegistration() {

        let name = displayName.trim();
        let normalizedEmail = email.trim();

        if (!name) {

            showRegistrationError('Името е задължително');
            return;

        }

        if (name.length < 6) {

            showRegistrationError('Името трябва да съдържа поне 6 символа');
            return;

        }

        if (!normalizedEmail) {

            showRegistrationError('Имейлът е задължителен');
            return;

        }

        if (password !== confirmedPassword) {

            showRegistrationError('Паролите не съвпадат.');
            return;

        }

        if (password.length < 6) {

            showRegistrationError('Паролата трябва да бъде поне 6 символа');
            return;

        }

        setValidationMessage('');
        setIsSubmitting(true);

        try {

            await requestApi.registration({

                displayName: displayName.trim(),
                email: normalizedEmail,
                password,

            });

        } catch (error) {

            showRegistrationError(getRegistrationErrorMessage(error));

        } finally {

            setIsSubmitting(false);

        }
    }

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.keyboardAvoidingView}
        >
            <ScrollView
                ref={scrollViewRef}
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
                        value={displayName}
                        onChangeText={setDisplayName}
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
                        value={email}
                        onChangeText={setEmail}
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
                        value={password}
                        onChangeText={setPassword}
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
                                scrollViewRef.current?.scrollToEnd({ animated: true });
                            });
                        }}
                        onSubmitEditing={submitRegistration}
                        secureTextEntry
                        style={styles.input}
                        textContentType="newPassword"
                        value={confirmedPassword}
                        onChangeText={setConfirmedPassword}
                    />

                    {validationMessage ? (
                        <Text style={styles.validationMessage}>{validationMessage}</Text>
                    ) : null}

                    <Pressable
                        accessibilityRole="button"
                        accessibilityState={{ disabled: isSubmitting }}
                        disabled={isSubmitting}
                        onPress={submitRegistration}
                        style={[styles.button, isSubmitting && styles.buttonDisabled]}
                    >
                        <Text style={styles.buttonText}>
                            {isSubmitting ? 'Регистриране...' : 'Регистрация'}
                        </Text>
                    </Pressable>

                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}
