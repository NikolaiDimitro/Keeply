import { useContext, useState } from 'react';
import { AuthenticatedContext } from '../providers/authProveders';
import requestApi from '../services/authRequester';

const passwordChangeErrorMessages = {
    'auth/invalid-credential': 'Текущата парола е невалидна.',
    'auth/wrong-password': 'Текущата парола е невалидна.',
    'auth/requires-recent-login': 'Излезте от профила и влезте отново, преди да смените паролата.',
    'auth/weak-password': 'Новата парола трябва да бъде поне 6 символа.',
    'auth/network-request-failed': 'Проблем с интернет връзката. Опитайте отново.',
};

export function useProfile() {
    const { user, refreshUser } = useContext(AuthenticatedContext);
    const [isSigningOut, setIsSigningOut] = useState(false);
    const [signOutError, setSignOutError] = useState('');
    const [isChangeName, setChangeName] = useState(false);
    const [editedName, setEditedName] = useState('');
    const [updatedDisplayName, setUpdatedDisplayName] = useState(null);
    const [isSavingName, setIsSavingName] = useState(false);
    const [nameError, setNameError] = useState('');
    const [nameSuccessMessage, setNameSuccessMessage] = useState('');
    const [isChangingPassword, setIsChangingPassword] = useState(false);
    const [isOldPassword, setOldPassword] = useState('');
    const [isOldConfirmedPassword, setOldConfirmedPassword] = useState('');
    const [isNewPassword, setNewPassword] = useState('');
    const [isNewConfirmedPassword, setNewConfirmedPassword] = useState('');
    const [passwordError, setPasswordError] = useState('');
    const [passwordSuccessMessage, setPasswordSuccessMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const displayName = updatedDisplayName ?? user?.displayName ?? 'Unknown';
    const email = user?.email || 'Unknown';

    async function handleSignOut() {
        setSignOutError('');
        setIsSigningOut(true);
        try {
            await requestApi.logout();
        } catch {
            setSignOutError('Неуспешен изход от профила. Опитайте отново.');
            setIsSigningOut(false);
        }
    }

    function changeName() {
        setEditedName(user?.displayName ?? '');
        setNameError('');
        setNameSuccessMessage('');
        setChangeName(true);
    }

    function cancelNameChange() {
        setEditedName('');
        setNameError('');
        setChangeName(false);
    }

    async function isChangingNameHandler() {
        const nextName = editedName.trim();
        if (!nextName) {
            setNameError('Името е задължително.');
            setTimeout(() => setNameError(''), 3000);
            return;
        }
        if (nextName.length < 6) {
            setNameError('Името трябва да бъде дълго поне 6 символа.');
            setTimeout(() => setNameError(''), 3000);
            return;
        }

        setNameError('');
        setIsSavingName(true);
        try {
            await requestApi.changingName(nextName);
            setUpdatedDisplayName(nextName);
            await refreshUser();
            setChangeName(false);
            setNameSuccessMessage('Името беше променено успешно.');
            setTimeout(() => setNameSuccessMessage(''), 3000);
        } catch {
            setNameError('Името не можа да бъде променено. Опитайте отново.');
            setTimeout(() => setNameError(''), 3000);
        } finally {
            setIsSavingName(false);
        }
    }

    function clearPasswordFields() {
        setOldPassword('');
        setOldConfirmedPassword('');
        setNewPassword('');
        setNewConfirmedPassword('');
    }

    function startPasswordChange() {
        setPasswordError('');
        setPasswordSuccessMessage('');
        clearPasswordFields();
        setIsChangingPassword(true);
    }

    function cancelPasswordChange() {
        setPasswordError('');
        clearPasswordFields();
        setIsChangingPassword(false);
    }

    async function onSubmitChangePasswordHandler() {
        setPasswordError('');
        setPasswordSuccessMessage('');

        if (!isOldPassword) {
            setPasswordError('Въведи текущата парола.');
            setTimeout(() => setPasswordError(''), 3000);
            return;
        }
        if (isOldPassword !== isOldConfirmedPassword) {
            setPasswordError('Въведените текущи пароли не съвпадат.');
            setTimeout(() => setPasswordError(''), 3000);
            return;
        }
        if (isNewPassword.length < 6) {
            setPasswordError('Новата парола трябва да бъде поне 6 символа.');
            setTimeout(() => setPasswordError(''), 3000);
            return;
        }
        if (isNewPassword !== isNewConfirmedPassword) {
            setPasswordError('Новите пароли не съвпадат.');
            setTimeout(() => setPasswordError(''), 3000);
            return;
        }
        if (isOldPassword === isNewPassword) {
            setPasswordError('Старата и новата парола трябва да бъдат различни!');
            setTimeout(() => setPasswordError(''), 3000);
            return;
        }
        if (!user) {
            setPasswordError('Няма влязъл потребител.');
            setTimeout(() => setPasswordError(''), 3000);
            return;
        }

        setIsSubmitting(true);
        try {
            await requestApi.changingPassword({
                user,
                currentPassword: isOldPassword,
                password: isNewPassword,
            });
            clearPasswordFields();
            setIsChangingPassword(false);
            setPasswordSuccessMessage('Паролата беше сменена успешно.');
            setTimeout(() => setPasswordSuccessMessage(''), 3000);
        } catch (error) {
            const code = error && typeof error === 'object' ? error.code : undefined;
            setPasswordError(
                passwordChangeErrorMessages[code]
                ?? 'Паролата не можа да бъде сменена. Опитайте отново.',
            );
            setTimeout(() => setPasswordError(''), 3000);
        } finally {
            setIsSubmitting(false);
        }
    }

    return {
        displayName,
        email,
        isSigningOut,
        signOutError,
        isChangeName,
        editedName,
        isSavingName,
        nameError,
        nameSuccessMessage,
        isChangingPassword,
        isOldPassword,
        isOldConfirmedPassword,
        isNewPassword,
        isNewConfirmedPassword,
        passwordError,
        passwordSuccessMessage,
        isSubmitting,
        setEditedName,
        setOldPassword,
        setOldConfirmedPassword,
        setNewPassword,
        setNewConfirmedPassword,
        handleSignOut,
        changeName,
        cancelNameChange,
        isChangingNameHandler,
        startPasswordChange,
        cancelPasswordChange,
        onSubmitChangePasswordHandler,
    };
}
