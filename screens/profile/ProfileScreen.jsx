import {
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    Text,
    TextInput,
    View,
} from 'react-native';
import { useProfile } from '../../hooks/useProfile';
import { profileStyles as styles } from '../../styles/profile';

export default function ProfileScreen() {
    const profile = useProfile();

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
            <ScrollView
                contentContainerStyle={styles.content}
                keyboardDismissMode="none"
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                style={styles.scrollView}
            >
                <View style={styles.profileCard}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarText}>
                            {profile.displayName.charAt(0).toLocaleUpperCase('bg-BG')}
                        </Text>
                    </View>
                    <Text style={styles.title}>{profile.displayName}</Text>
                    <Text style={styles.email}>{profile.email}</Text>
                </View>

                <View style={styles.section}>
                    {profile.isChangeName ? (
                        <View style={styles.sectionCopy}>
                            <Text style={styles.sectionTitle}>Име</Text>
                            <TextInput
                                accessibilityLabel="Ново име"
                                autoCapitalize="words"
                                onChangeText={profile.setEditedName}
                                placeholder="Име"
                                style={styles.sectionValue}
                                value={profile.editedName}
                            />
                        </View>
                    ) : (
                        <View style={styles.sectionCopy}>
                            <Text style={styles.sectionTitle}>Име</Text>
                            <Text style={styles.sectionValue}>{profile.displayName}</Text>
                        </View>
                    )}

                    {profile.isChangeName ? (
                        <>
                            <Pressable
                                accessibilityRole="button"
                                accessibilityState={{ disabled: profile.isSavingName }}
                                disabled={profile.isSavingName}
                                onPress={profile.isChangingNameHandler}
                                style={styles.secondaryButton}
                            >
                                <Text style={styles.secondaryButtonText}>
                                    {profile.isSavingName ? 'Запазване...' : 'Запази'}
                                </Text>
                            </Pressable>
                            <Pressable
                                accessibilityRole="button"
                                accessibilityState={{ disabled: profile.isSavingName }}
                                disabled={profile.isSavingName}
                                onPress={profile.cancelNameChange}
                                style={styles.secondaryButton}
                            >
                                <Text style={styles.secondaryButtonText}>Отказ</Text>
                            </Pressable>
                        </>
                    ) : (
                        <Pressable
                            style={styles.secondaryButton}
                            onPress={profile.changeName}
                        >
                            <Text style={styles.secondaryButtonText}>Промени</Text>
                        </Pressable>
                    )}
                </View>

                {profile.nameError ? (
                    <Text style={styles.profileError}>{profile.nameError}</Text>
                ) : null}
                {profile.nameSuccessMessage ? (
                    <Text style={styles.passwordSuccessMessage}>
                        {profile.nameSuccessMessage}
                    </Text>
                ) : null}

                {profile.isChangingPassword ? (
                    <View style={[styles.section, styles.passwordSection]}>
                        <View style={styles.passwordForm}>
                            <Text style={styles.sectionTitle}>Смяна на парола</Text>

                            <View style={styles.passwordField}>
                                <Text style={styles.passwordLabel}>Стара парола</Text>
                                <TextInput
                                    accessibilityLabel="Стара парола"
                                    secureTextEntry
                                    onChangeText={profile.setOldPassword}
                                    style={styles.passwordInput}
                                    value={profile.isOldPassword}
                                />
                            </View>
                            <View style={styles.passwordField}>
                                <Text style={styles.passwordLabel}>Повтори старата парола</Text>
                                <TextInput
                                    accessibilityLabel="Повтори старата парола"
                                    secureTextEntry
                                    onChangeText={profile.setOldConfirmedPassword}
                                    style={styles.passwordInput}
                                    value={profile.isOldConfirmedPassword}
                                />
                            </View>
                            <View style={styles.passwordField}>
                                <Text style={styles.passwordLabel}>Нова парола</Text>
                                <TextInput
                                    accessibilityLabel="Нова парола"
                                    secureTextEntry
                                    onChangeText={profile.setNewPassword}
                                    style={styles.passwordInput}
                                    value={profile.isNewPassword}
                                />
                            </View>
                            <View style={styles.passwordField}>
                                <Text style={styles.passwordLabel}>Повтори новата парола</Text>
                                <TextInput
                                    accessibilityLabel="Повтори новата парола"
                                    onChangeText={profile.setNewConfirmedPassword}
                                    secureTextEntry
                                    style={styles.passwordInput}
                                    value={profile.isNewConfirmedPassword}
                                />
                            </View>

                            {profile.passwordError ? (
                                <Text style={styles.profileError}>{profile.passwordError}</Text>
                            ) : null}

                            <Pressable
                                accessibilityRole="button"
                                accessibilityState={{ disabled: profile.isSubmitting }}
                                disabled={profile.isSubmitting}
                                style={styles.passwordConfirmButton}
                                onPress={profile.onSubmitChangePasswordHandler}
                            >
                                <Text style={styles.passwordConfirmButtonText}>
                                    {profile.isSubmitting ? 'Запазване...' : 'Потвърди'}
                                </Text>
                            </Pressable>
                            <Pressable
                                accessibilityRole="button"
                                accessibilityState={{ disabled: profile.isSubmitting }}
                                disabled={profile.isSubmitting}
                                onPress={profile.cancelPasswordChange}
                                style={styles.passwordConfirmButton}
                            >
                                <Text style={styles.passwordConfirmButtonText}>Отказ</Text>
                            </Pressable>
                            <Pressable
                                accessibilityRole="button"
                                accessibilityState={{ disabled: profile.isSigningOut }}
                                disabled={profile.isSigningOut}
                                onPress={profile.handleSignOut}
                                style={({ pressed }) => [
                                    styles.signOutButton,
                                    pressed && styles.signOutButtonPressed,
                                ]}
                            >
                                <Text style={styles.signOutText}>
                                    {profile.isSigningOut ? 'Излизане...' : 'Излез от профил'}
                                </Text>
                            </Pressable>
                        </View>
                    </View>
                ) : (
                    <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Смени паролата"
                        onPress={profile.startPasswordChange}
                        style={styles.section}
                    >
                        <View style={styles.sectionCopy}>
                            <Text style={styles.sectionTitle}>Парола</Text>
                        </View>
                        <View style={[styles.secondaryButton, styles.passwordToggleButton]}>
                            <Text style={styles.secondaryButtonText}>Смени паролата</Text>
                        </View>
                    </Pressable>
                )}

                {profile.passwordSuccessMessage ? (
                    <Text style={styles.passwordSuccessMessage}>
                        {profile.passwordSuccessMessage}
                    </Text>
                ) : null}

                {!profile.isChangingPassword ? (
                    <Pressable
                        accessibilityRole="button"
                        accessibilityState={{ disabled: profile.isSigningOut }}
                        disabled={profile.isSigningOut}
                        onPress={profile.handleSignOut}
                        style={({ pressed }) => [
                            styles.signOutButton,
                            pressed && styles.signOutButtonPressed,
                        ]}
                    >
                        <Text style={styles.signOutText}>
                            {profile.isSigningOut ? 'Излизане...' : 'Излез от профил'}
                        </Text>
                    </Pressable>
                ) : null}

                {profile.signOutError ? (
                    <Text style={{ color: '#B91C1C', textAlign: 'center' }}>
                        {profile.signOutError}
                    </Text>
                ) : null}
            </ScrollView>
        </KeyboardAvoidingView>
    );
}
