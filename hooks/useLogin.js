import { useState } from 'react';
import requestApi from '../services/authRequester';

const loginErrorMessages = {
    'auth/invalid-email': 'Невалиден имейл',
    'auth/invalid-credential': 'Грешен имейл или парола',
    'auth/user-not-found': 'Грешен имейл',
    'auth/wrong-password': 'Грешна парола',
    'auth/user-disabled': 'Профилът е деактивиран',
    'auth/too-many-requests': 'Твърде много опити. Моля, опитайте по-късно',
    'auth/network-request-failed': 'Проблем с интернет връзката. Опитайте по-късно.',
};

export function useLogin() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [validMessage, setValidMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    async function submitLogin() {
        const normalizedEmail = email.trim();

        if (!normalizedEmail) {
            setValidMessage('Полето за имейл е задължително');
            return;
        }
        if (!password) {
            setValidMessage('Полето за парола е задължително');
            return;
        }

        setValidMessage('');
        setIsSubmitting(true);

        try {
            await requestApi.login({ email: normalizedEmail, password });
        } catch (error) {
            const code = error && typeof error === 'object' ? error.code : undefined;
            setValidMessage(
                loginErrorMessages[code]
                ?? 'Влизането в профила беше неуспешно. Моля, опитайте отново.',
            );
        } finally {
            setIsSubmitting(false);
        }
    }

    return {
        email,
        password,
        validMessage,
        isSubmitting,
        setEmail,
        setPassword,
        submitLogin,
    };
}
