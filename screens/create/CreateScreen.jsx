import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    Switch,
    Text,
    TextInput,
    View,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useCreateItem } from '../../hooks/useCreateItem';
import { createStyles as styles } from '../../styles/create';

const documentTypes = [
    'Касова бележка',
    'Фактура',
    'Гаранционна карта',
];

function formatDate(date) {
    return date
        ? date.toLocaleDateString('bg-BG', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
        })
        : 'Избери дата';
}

export default function CreateScreen({ navigation }) {
    const createItem = useCreateItem(navigation);

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.keyboardAvoidingView}
        >
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.card}>
                    <Text style={styles.eyebrow}>МОЯТ ИНВЕНТАР</Text>
                    <Text style={styles.title}>Добави вещ</Text>
                    <Text style={styles.subtitle}>
                        Запиши информацията и документите за вещта.
                    </Text>

                    <Text style={styles.label}>Име на вещта</Text>
                    <TextInput
                        accessibilityLabel="Име на вещта"
                        autoCapitalize="sentences"
                        onChangeText={(value) => {
                            createItem.setItemName(value);
                            createItem.clearFieldError('itemName');
                        }}
                        placeholder="Например: Безжични слушалки"
                        placeholderTextColor="#8290A5"
                        returnKeyType="next"
                        style={styles.input}
                        value={createItem.itemName}
                    />
                    {createItem.fieldErrors.itemName ? (
                        <Text style={styles.validationMessage}>
                            {createItem.fieldErrors.itemName}
                        </Text>
                    ) : null}

                    <Text style={styles.label}>Категория</Text>
                    <TextInput
                        accessibilityLabel="Категория"
                        onChangeText={(value) => {
                            createItem.setCategory(value);
                            createItem.clearFieldError('category');
                        }}
                        placeholder="Например: Електроника"
                        placeholderTextColor="#8290A5"
                        returnKeyType="next"
                        style={styles.input}
                        value={createItem.category}
                    />
                    {createItem.fieldErrors.category ? (
                        <Text style={styles.validationMessage}>
                            {createItem.fieldErrors.category}
                        </Text>
                    ) : null}

                    <Text style={styles.label}>Цена</Text>
                    <TextInput
                        accessibilityLabel="Цена"
                        keyboardType="decimal-pad"
                        onChangeText={(value) => {
                            createItem.setPrice(value);
                            createItem.clearFieldError('price');
                        }}
                        placeholder="Например: 49,90"
                        placeholderTextColor="#8290A5"
                        returnKeyType="next"
                        style={styles.input}
                        value={createItem.price}
                    />
                    {createItem.fieldErrors.price ? (
                        <Text style={styles.validationMessage}>
                            {createItem.fieldErrors.price}
                        </Text>
                    ) : null}

                    <Text style={styles.label}>Дата на покупка</Text>
                    <Pressable
                        accessibilityRole="button"
                        onPress={() => createItem.openDatePicker('purchaseDate')}
                        style={styles.dateInput}
                    >
                        <Text
                            style={
                                createItem.purchaseDate
                                    ? styles.dateValue
                                    : styles.datePlaceholder
                            }
                        >
                            {formatDate(createItem.purchaseDate)}
                        </Text>
                        <Text style={styles.dateIcon}>▦</Text>
                    </Pressable>
                    {createItem.fieldErrors.purchaseDate ? (
                        <Text style={styles.validationMessage}>
                            {createItem.fieldErrors.purchaseDate}
                        </Text>
                    ) : null}

                    <Text style={styles.label}>Гаранция</Text>
                    <TextInput
                        accessibilityLabel="Продължителност на гаранцията"
                        keyboardType="number-pad"
                        onChangeText={(value) => {
                            createItem.setWarrantyMonths(value.replace(/\D/g, ''));
                            createItem.clearFieldError('warrantyMonths');
                        }}
                        placeholder="Брой месеци, например: 24"
                        placeholderTextColor="#8290A5"
                        returnKeyType="next"
                        style={styles.input}
                        value={createItem.warrantyMonths}
                    />
                    {createItem.fieldErrors.warrantyMonths ? (
                        <Text style={styles.validationMessage}>
                            {createItem.fieldErrors.warrantyMonths}
                        </Text>
                    ) : null}

                    <Text style={styles.label}>Крайна дата на гаранцията</Text>
                    <View style={styles.dateInput}>
                        <Text
                            style={
                                createItem.warrantyEndDate
                                    ? styles.dateValue
                                    : styles.datePlaceholder
                            }
                        >
                            {createItem.warrantyEndDate
                                ? formatDate(createItem.warrantyEndDate)
                                : 'Въведи дата и период'}
                        </Text>
                    </View>

                    {createItem.activeDatePicker ? (
                        <View style={styles.datePickerContainer}>
                            <DateTimePicker
                                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                                maximumDate={
                                    createItem.activeDatePicker === 'purchaseDate'
                                        ? new Date()
                                        : undefined
                                }
                                mode="date"
                                onDismiss={() => createItem.setActiveDatePicker(null)}
                                onValueChange={createItem.handleDateChange}
                                value={createItem.purchaseDate || new Date()}
                            />
                            {Platform.OS === 'ios' ? (
                                <Pressable
                                    accessibilityRole="button"
                                    onPress={() => createItem.setActiveDatePicker(null)}
                                    style={styles.dateDoneButton}
                                >
                                    <Text style={styles.dateDoneText}>Готово</Text>
                                </Pressable>
                            ) : null}
                        </View>
                    ) : null}

                    <Text style={styles.label}>Магазин</Text>
                    <TextInput
                        accessibilityLabel="Магазин"
                        autoCapitalize="words"
                        onChangeText={(value) => {
                            createItem.setStore(value);
                            createItem.clearFieldError('store');
                        }}
                        placeholder="Например: Технополис"
                        placeholderTextColor="#8290A5"
                        returnKeyType="next"
                        style={styles.input}
                        value={createItem.store}
                    />
                    {createItem.fieldErrors.store ? (
                        <Text style={styles.validationMessage}>
                            {createItem.fieldErrors.store}
                        </Text>
                    ) : null}

                    <Text style={styles.label}>Местоположение</Text>
                    <TextInput
                        accessibilityLabel="Местоположение"
                        autoCapitalize="words"
                        onChangeText={createItem.setLocation}
                        placeholder="Например: Спалня"
                        placeholderTextColor="#8290A5"
                        returnKeyType="next"
                        style={styles.input}
                        value={createItem.location}
                    />

                    <Text style={styles.label}>Бележки</Text>
                    <TextInput
                        accessibilityLabel="Бележки"
                        multiline
                        onChangeText={createItem.setNotes}
                        placeholder="Добави допълнителни подробности"
                        placeholderTextColor="#8290A5"
                        style={[styles.input, styles.notesInput]}
                        textAlignVertical="top"
                        value={createItem.notes}
                    />

                    <View style={styles.importantRow}>
                        <View style={styles.importantCopy}>
                            <Text style={styles.importantTitle}>Важна вещ</Text>
                            <Text style={styles.importantHint}>
                                Отбележи, ако искаш да я намираш по-лесно.
                            </Text>
                        </View>
                        <Switch
                            accessibilityLabel="Важна вещ"
                            onValueChange={createItem.setIsImportant}
                            thumbColor="#FFFFFF"
                            trackColor={{ false: '#CBD5E1', true: '#3AA878' }}
                            value={createItem.isImportant}
                        />
                    </View>

                    <Text style={styles.sectionTitle}>Документи</Text>
                    <Text style={styles.documentHint}>
                        Касова бележка, фактура или гаранционна карта
                    </Text>

                    <View style={styles.documentCard}>
                        <View style={styles.documentCopy}>
                            <Text style={styles.documentCardText}>
                                Прикачи документ към вещта
                            </Text>
                            <Text style={styles.documentTypes}>
                                {documentTypes.join(' · ')}
                            </Text>
                        </View>
                        <Pressable
                            accessibilityRole="button"
                            onPress={createItem.pickDocument}
                            style={styles.attachButton}
                        >
                            <Text style={styles.attachButtonText}>＋ Прикачи</Text>
                        </Pressable>
                    </View>

                    {createItem.attachments.map((file) => (
                        <View key={file.id} style={styles.fileRow}>
                            <Text style={styles.fileIcon}>
                                {file.mimeType === 'application/pdf' ? 'PDF' : 'ФАЙЛ'}
                            </Text>
                            <Text numberOfLines={1} style={styles.fileName}>
                                {file.name}
                            </Text>
                            <Pressable
                                accessibilityLabel={`Премахни ${file.name}`}
                                accessibilityRole="button"
                                hitSlop={8}
                                onPress={() => createItem.removeAttachment(file.id)}
                            >
                                <Text style={styles.removeFile}>×</Text>
                            </Pressable>
                        </View>
                    ))}

                    {createItem.submitError ? (
                        <Text
                            accessibilityLiveRegion="polite"
                            style={styles.submitError}
                        >
                            {createItem.submitError}
                        </Text>
                    ) : null}

                    <Pressable
                        accessibilityRole="button"
                        accessibilityState={{ disabled: createItem.isSubmitting }}
                        disabled={createItem.isSubmitting}
                        onPress={createItem.handleSaveItem}
                        style={[
                            styles.submitButton,
                            createItem.isSubmitting && styles.submitButtonDisabled,
                        ]}
                    >
                        {createItem.isSubmitting ? (
                            <ActivityIndicator color="#172B4D" size="small" />
                        ) : null}
                        <Text style={styles.submitButtonText}>
                            {createItem.isSubmitting ? 'Запазване...' : 'Запази вещта'}
                        </Text>
                    </Pressable>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}
