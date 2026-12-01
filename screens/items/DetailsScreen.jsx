import { useEffect, useState } from 'react';
import { Alert, BackHandler, Image, Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
    runOnJS,
    useAnimatedStyle,
    useSharedValue,
    withSpring,
    withTiming,
} from 'react-native-reanimated';
import ConfirmationDialog from '../../components/ConfirmationDialog';
import { itemDetailsStyles as styles } from '../../styles/components';
import { deleteRequest } from '../../services/itemRequester';

function DetailRow({ label, value }) {
    return (
        <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>{label}</Text>
            <Text style={styles.detailValue}>{value || 'Няма добавена информация'}</Text>
        </View>
    );
}

export default function DetailsScreen({ route, navigation }) {

    const { item } = route.params;
    const documents = [
        ...(Array.isArray(item.attachments) ? item.attachments : []),
        ...(Array.isArray(item.documents) ? item.documents : []),
    ].map((document, index) => {
        if (typeof document === 'string') {
            return {
                id: `document-${document}-${index}`,
                name: document,
                mimeType: null,
                url: null,
            };
        }

        return {
            id: `attachment-${document.storagePath || document.url || document.name}-${index}`,
            name: document.name || 'Прикачен файл',
            mimeType: document.mimeType,
            url: document.url,
        };
    }).filter((document) => document.name);
    const [isDeleteDialogVisible, setDeleteDialogVisible] = useState(false);
    const deleteDragX = useSharedValue(0);
    const warrantyDuration = item.warranty || (
        item.warrantyMonths
            ? `${item.warrantyMonths} ${item.warrantyMonths === 1 ? 'месец' : 'месеца'}`
            : null
    );

    function closeDeleteDialog() {
        deleteDragX.value = withSpring(0);
        setDeleteDialogVisible(false);
    }

    function goToInventory() {
        navigation.reset({
            index: 0,
            routes: [{ name: 'InventorList' }],
        });
    }

    useEffect(() => {
        const subscription = BackHandler.addEventListener(
            'hardwareBackPress',
            () => {
                goToInventory();
                return true;
            },
        );

        return () => subscription.remove();
    }, [navigation]);

    const deleteGesture = Gesture.Pan()
        .activeOffsetX([-8, 8])
        .onUpdate((event) => {
            deleteDragX.value = Math.max(-120, Math.min(0, event.translationX));
        })
        .onEnd((event) => {
            if (event.translationX < -70) {
                deleteDragX.value = withTiming(-120, { duration: 160 });
                runOnJS(setDeleteDialogVisible)(true);
            } else {
                deleteDragX.value = withSpring(0);
            }
        });

    const deleteButtonAnimatedStyle = useAnimatedStyle(() => ({
        opacity: 1 - Math.min(Math.abs(deleteDragX.value) / 240, 0.3),
        transform: [{ translateX: deleteDragX.value }],
    }));

    async function handleDeleteItem() {
        try {
            await deleteRequest(item.docId);
            closeDeleteDialog();
            goToInventory();
        } catch (error) {
            closeDeleteDialog();
            Alert.alert('Грешка', 'Вещта не можа да бъде изтрита. Опитай отново.');
        }
    }

    async function openDocument(document) {
        if (!document.url) {
            Alert.alert('Файлът не е наличен', 'Този документ няма запазен адрес.');
            return;
        }

        try {
            const canOpen = await Linking.canOpenURL(document.url);
            if (!canOpen) {
                throw new Error('No application can open this URL');
            }
            await Linking.openURL(document.url);
        } catch (error) {
            console.error('Could not open attachment:', error);
            Alert.alert('Грешка', 'Файлът не можа да бъде отворен.');
        }
    }

    function getDocumentType(document) {
        if (document.mimeType === 'application/pdf' || /\.pdf$/i.test(document.name)) {
            return 'PDF';
        }
        if (
            document.mimeType?.startsWith('image/')
            || /\.(jpg|jpeg|png|heic)$/i.test(document.name)
        ) {
            return 'СНИМКА';
        }
        return 'ФАЙЛ';
    }

    function isImageDocument(document) {
        return (
            document.mimeType?.startsWith('image/')
            || /\.(jpg|jpeg|png|heic)$/i.test(document.name)
        );
    }

    return (
        <View style={styles.screen}>
            <Pressable
                accessibilityLabel="Назад"
                accessibilityRole="button"
                onPress={goToInventory}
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
            >
                <View style={styles.heroCard}>
                    <View
                        style={[
                            styles.itemMark,
                            { backgroundColor: item.color || '#E9FAF0' },
                        ]}
                    >
                        <Text style={styles.itemMarkText}>{item.mark || '•'}</Text>
                    </View>
                    <Text style={styles.eyebrow}>ДЕТАЙЛИ ЗА ВЕЩТА</Text>
                    <Text style={styles.title}>{item.name}</Text>
                    {!!item.category && (
                        <View style={styles.categoryBadge}>
                            <Text style={styles.categoryText}>{item.category}</Text>
                        </View>
                    )}
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Информация</Text>
                    <DetailRow label="Местоположение" value={item.location} />
                    <DetailRow label="Цена" value={item.price} />
                    <DetailRow label="Магазин" value={item.store} />
                    <DetailRow label="Дата на покупка" value={item.purchaseDate} />
                </View>

                <View style={styles.warrantyCard}>
                    <Text style={styles.sectionTitle}>Гаранция</Text>
                    <DetailRow label="Продължителност" value={warrantyDuration} />
                    <DetailRow label="Валидна до" value={item.warrantyEndDate} />
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Бележки</Text>
                    <Text style={styles.notes}>
                        {item.notes || 'Няма добавени бележки за тази вещ.'}
                    </Text>
                </View>

                <View style={styles.section}>
                    <View style={styles.documentsHeading}>
                        <Text style={styles.sectionTitle}>Документи</Text>
                        <Text style={styles.documentCount}>{documents.length}</Text>
                    </View>
                    {documents.length ? (
                        documents.map((document) => (
                            <Pressable
                                accessibilityRole="button"
                                key={document.id}
                                onPress={() => openDocument(document)}
                                style={({ pressed }) => [
                                    styles.documentRow,
                                    pressed && styles.documentRowPressed,
                                ]}
                            >
                                {isImageDocument(document) && document.url ? (
                                    <Image
                                        accessibilityLabel={document.name}
                                        resizeMode="cover"
                                        source={{ uri: document.url }}
                                        style={styles.documentPreview}
                                    />
                                ) : (
                                    <View style={styles.documentMark}>
                                        <Text style={styles.documentMarkText}>
                                            {getDocumentType(document)}
                                        </Text>
                                    </View>
                                )}
                                <Text numberOfLines={1} style={styles.documentName}>
                                    {document.name}
                                </Text>
                                {document.url ? (
                                    <Text style={styles.documentOpenText}>Отвори</Text>
                                ) : null}
                            </Pressable>
                        ))
                    ) : (
                        <Text style={styles.notes}>Няма прикачени документи.</Text>
                    )}
                </View>

                <View style={styles.actions}>
                    <Pressable
                        accessibilityRole="button"
                        onPress={() => navigation.navigate('Edit', { item })}
                        style={styles.editButton}
                    >
                        <Text style={styles.editButtonText}>Промени вещта</Text>
                    </Pressable>
                    <GestureDetector gesture={deleteGesture}>
                        <Animated.View style={deleteButtonAnimatedStyle}>
                            <Pressable
                                accessibilityRole="button"
                                onPress={() => setDeleteDialogVisible(true)}
                                style={({ pressed }) => [
                                    styles.deleteButton,
                                    pressed && styles.deleteButtonPressed,
                                ]}
                            >
                                <Text style={styles.deleteButtonText}>Изтрий вещта</Text>
                            </Pressable>
                        </Animated.View>
                    </GestureDetector>
                </View>
            </ScrollView>
            <ConfirmationDialog
                visible={isDeleteDialogVisible}
                title="Изтриване на вещ"
                message={`Сигурни ли сте, че искате да изтриете „${item.name}“?`}
                onCancel={closeDeleteDialog}
                onConfirm={handleDeleteItem}
            />
        </View>
    );
}

