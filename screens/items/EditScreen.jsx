import {
    ActivityIndicator,
    Platform,
    Pressable,
    ScrollView,
    Text,
    TextInput,
    View,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useEditItem } from '../../hooks/useEditItem';
import { itemEditStyles as styles } from '../../styles/itemEdit';

function EditField({ label, value, onChangeText, placeholder, multiline = false, keyboardType, error }) {
    return (
        <View style={styles.fieldGroup}>
            <Text style={styles.label}>{label}</Text>
            <TextInput
                accessibilityLabel={label}
                keyboardType={keyboardType}
                multiline={multiline}
                onChangeText={onChangeText}
                placeholder={placeholder}
                placeholderTextColor="#8290A5"
                style={[styles.input, styles.inputValue, multiline && styles.multilineInput]}
                textAlignVertical={multiline ? 'top' : 'center'}
                value={value}
            />
            {error ? <Text style={styles.validationMessage}>{error}</Text> : null}
        </View>
    );
}

function formatDate(date) {
    return date.toLocaleDateString('bg-BG', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    });
}

export default function EditScreen({ route, navigation }) {
    return (
        <EditForm
            key={route.params.item.docId}
            item={route.params.item}
            navigation={navigation}
        />
    );
}

function EditForm({ item, navigation }) {
    const edit = useEditItem(item, navigation);

    return (
        <View style={styles.screen}>
            <Pressable
                accessibilityLabel="Назад"
                accessibilityRole="button"
                onPress={edit.goToInventory}
                style={({ pressed }) => [
                    styles.backButton,
                    pressed && styles.backButtonPressed,
                ]}
            >
                <Text style={styles.backIcon}>‹</Text>
                <Text style={styles.backButtonText}>Назад</Text>
            </Pressable>

            <ScrollView
                contentContainerStyle={styles.content}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                style={styles.scrollView}
            >
                <View style={styles.card}>
                    <Text style={styles.eyebrow}>МОЯТ ИНВЕНТАР</Text>
                    <Text style={styles.title}>Промени вещта</Text>
                    <Text style={styles.subtitle}>Редактирай информацията за вещта.</Text>

                    <EditField
                        error={edit.fieldErrors.name}
                        label="Име на вещта"
                        onChangeText={(value) => {
                            edit.setName(value);
                            edit.clearFieldError('name');
                        }}
                        placeholder="Например: Безжични слушалки"
                        value={edit.name}
                    />
                    <EditField
                        error={edit.fieldErrors.category}
                        label="Категория"
                        onChangeText={(value) => {
                            edit.setCategory(value);
                            edit.clearFieldError('category');
                        }}
                        placeholder="Например: Електроника"
                        value={edit.category}
                    />
                    <EditField
                        error={edit.fieldErrors.price}
                        keyboardType="decimal-pad"
                        label="Цена"
                        onChangeText={(value) => {
                            edit.setPrice(value);
                            edit.clearFieldError('price');
                        }}
                        placeholder="Например: 249,90"
                        value={edit.price}
                    />

                    <Text style={styles.label}>Дата на покупка</Text>
                    <Pressable
                        accessibilityLabel="Дата на покупка"
                        accessibilityRole="button"
                        onPress={() => edit.setPurchaseDatePickerVisible(true)}
                        style={styles.dateInput}
                    >
                        <Text style={edit.purchaseDate ? styles.dateValue : styles.datePlaceholder}>
                            {edit.purchaseDate ? formatDate(edit.purchaseDate) : 'Избери дата'}
                        </Text>
                        <Text style={styles.dateIcon}>▦</Text>
                    </Pressable>
                    {edit.isPurchaseDatePickerVisible ? (
                        <View style={styles.datePickerContainer}>
                            <DateTimePicker
                                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                                maximumDate={new Date()}
                                mode="date"
                                onDismiss={() => edit.setPurchaseDatePickerVisible(false)}
                                onValueChange={edit.handlePurchaseDateChange}
                                value={edit.purchaseDate || new Date()}
                            />
                            {Platform.OS === 'ios' ? (
                                <Pressable
                                    accessibilityRole="button"
                                    onPress={() => edit.setPurchaseDatePickerVisible(false)}
                                    style={styles.dateDoneButton}
                                >
                                    <Text style={styles.dateDoneText}>Готово</Text>
                                </Pressable>
                            ) : null}
                        </View>
                    ) : null}
                    {edit.fieldErrors.purchaseDate ? (
                        <Text style={styles.validationMessage}>
                            {edit.fieldErrors.purchaseDate}
                        </Text>
                    ) : null}

                    <EditField
                        error={edit.fieldErrors.warrantyMonths}
                        keyboardType="number-pad"
                        label="Продължителност на гаранцията (месеци)"
                        onChangeText={edit.handleWarrantyMonthsChange}
                        placeholder="Например: 24"
                        value={edit.warrantyMonths}
                    />

                    <Text style={styles.label}>Крайна дата на гаранцията</Text>
                    <Pressable
                        accessibilityLabel="Крайна дата на гаранцията"
                        accessibilityRole="button"
                        onPress={() => edit.setWarrantyEndDatePickerVisible(true)}
                        style={styles.dateInput}
                    >
                        <Text style={edit.warrantyEndDate ? styles.dateValue : styles.datePlaceholder}>
                            {edit.warrantyEndDate
                                ? formatDate(edit.warrantyEndDate)
                                : 'Въведи дата и период'}
                        </Text>
                        <Text style={styles.dateIcon}>▦</Text>
                    </Pressable>
                    {edit.isWarrantyEndDatePickerVisible ? (
                        <View style={styles.datePickerContainer}>
                            <DateTimePicker
                                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                                minimumDate={edit.purchaseDate || undefined}
                                mode="date"
                                onDismiss={() => edit.setWarrantyEndDatePickerVisible(false)}
                                onValueChange={edit.handleWarrantyEndDateChange}
                                value={edit.warrantyEndDate || edit.purchaseDate || new Date()}
                            />
                            {Platform.OS === 'ios' ? (
                                <Pressable
                                    accessibilityRole="button"
                                    onPress={() => edit.setWarrantyEndDatePickerVisible(false)}
                                    style={styles.dateDoneButton}
                                >
                                    <Text style={styles.dateDoneText}>Готово</Text>
                                </Pressable>
                            ) : null}
                        </View>
                    ) : null}

                    <EditField
                        error={edit.fieldErrors.store}
                        label="Магазин"
                        onChangeText={(value) => {
                            edit.setStore(value);
                            edit.clearFieldError('store');
                        }}
                        placeholder="Например: Технополис"
                        value={edit.store}
                    />
                    <EditField
                        label="Местоположение"
                        onChangeText={edit.setLocation}
                        placeholder="Например: Спалня"
                        value={edit.location}
                    />
                    <EditField
                        label="Бележки"
                        multiline
                        onChangeText={edit.setNotes}
                        placeholder="Добави допълнителни подробности"
                        value={edit.notes}
                    />

                    <Text style={styles.label}>Документи</Text>
                    <View style={styles.documentCard}>
                        {edit.documents.length ? (
                            edit.documents.map((document) => (
                                <View key={document.id} style={styles.documentRow}>
                                    <View style={styles.documentMark}>
                                        <Text style={styles.documentMarkText}>{document.type}</Text>
                                    </View>
                                    <Text numberOfLines={1} style={styles.documentName}>
                                        {document.name}
                                    </Text>
                                    {document.pendingId ? (
                                        <Pressable
                                            accessibilityLabel={`Премахни ${document.name}`}
                                            accessibilityRole="button"
                                            hitSlop={8}
                                            onPress={() => edit.removePendingAttachment(document.pendingId)}
                                            style={styles.removeDocumentButton}
                                        >
                                            <Text style={styles.removeDocumentText}>×</Text>
                                        </Pressable>
                                    ) : null}
                                </View>
                            ))
                        ) : (
                            <Text style={styles.placeholder}>Няма прикачени документи</Text>
                        )}
                    </View>

                    <Pressable
                        accessibilityRole="button"
                        disabled={edit.isSaving || edit.isPickingDocuments}
                        onPress={edit.handlePickDocuments}
                        style={styles.fileButton}
                    >
                        <Text style={styles.fileButtonText}>
                            {edit.isPickingDocuments ? 'Избиране...' : 'Промени документите'}
                        </Text>
                    </Pressable>

                    <Pressable
                        accessibilityRole="button"
                        accessibilityState={{ disabled: edit.isSaving || edit.isPickingDocuments }}
                        disabled={edit.isSaving || edit.isPickingDocuments}
                        onPress={edit.handleSave}
                        style={styles.primaryButton}
                    >
                        {edit.isSaving ? (
                            <ActivityIndicator
                                color="#172B4D"
                                size="small"
                                style={styles.savingIndicator}
                            />
                        ) : null}
                        <Text style={styles.primaryButtonText}>
                            {edit.isSaving ? 'Запазване...' : 'Запази промените'}
                        </Text>
                    </Pressable>
                    <Pressable
                        accessibilityRole="button"
                        disabled={edit.isSaving || edit.isPickingDocuments}
                        onPress={edit.goToInventory}
                        style={styles.secondaryButton}
                    >
                        <Text style={styles.secondaryButtonText}>Отказ</Text>
                    </Pressable>
                </View>
            </ScrollView>
        </View>
    );
}
