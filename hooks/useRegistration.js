import { useEffect, useRef, useState } from 'react';
import requestApi from '../services/authRequester';

const registrationErrorMessages = {
    'auth/email-already-in-use': 'Този имейл вече е регистриран.',
    'auth/invalid-email': 'Имейлът не е валиден.',
    'auth/weak-password': 'Паролата е твърде слаба.',
    'auth/network-request-failed': 'Проблем с интернет връзката. Опитай отново.',
};

export function useRegistration() {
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

    useEffect(() => () => {
        if (validationTimerRef.current) {
            clearTimeout(validationTimerRef.current);
        }
    }, []);

    async function submitRegistration() {
        const name = displayName.trim();
        const normalizedEmail = email.trim();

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
                displayName: name,
                email: normalizedEmail,
                password,
            });
        } catch (error) {
            const code = error && typeof error === 'object' ? error.code : undefined;
            showRegistrationError(
                registrationErrorMessages[code]
                ?? 'Регистрацията не беше успешна. Моля, опитайте отново.',
            );
        } finally {
            setIsSubmitting(false);
        }
    }

    return {
        displayName,
        email,
        password,
        confirmedPassword,
        validationMessage,
        isSubmitting,
        scrollViewRef,
        setDisplayName,
        setEmail,
        setPassword,
        setConfirmedPassword,
        submitRegistration,
    };
}
