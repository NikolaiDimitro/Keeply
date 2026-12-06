import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated from 'react-native-reanimated';
import ConfirmationDialog from '../../components/ConfirmationDialog';
import { itemDetailsStyles as styles } from '../../styles/itemDetails';
import { useItemDetails } from '../../hooks/useItemDetails';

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
    const details = useItemDetails(item, navigation);
    const warrantyDuration = item.warranty || (
        item.warrantyMonths
            ? `${item.warrantyMonths} ${item.warrantyMonths === 1 ? 'месец' : 'месеца'}`
            : null
    );

    return (
        <View style={styles.screen}>
            <Pressable
                accessibilityLabel="Назад"
                accessibilityRole="button"
                onPress={details.goToInventory}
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
                        <Text style={styles.documentCount}>{details.documents.length}</Text>
                    </View>
                    {details.documents.length ? (
                        details.documents.map((document) => (
                            <Pressable
                                accessibilityRole="button"
                                key={document.id}
                                onPress={() => details.openDocument(document)}
                                style={({ pressed }) => [
                                    styles.documentRow,
                                    pressed && styles.documentRowPressed,
                                ]}
                            >
                                {details.isImageDocument(document) && document.url ? (
                                    <Image
                                        accessibilityLabel={document.name}
                                        resizeMode="cover"
                                        source={{ uri: document.url }}
                                        style={styles.documentPreview}
                                    />
                                ) : (
                                    <View style={styles.documentMark}>
                                        <Text style={styles.documentMarkText}>
                                            {details.getDocumentType(document)}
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
                    <GestureDetector gesture={details.deleteGesture}>
                        <Animated.View style={details.deleteButtonAnimatedStyle}>
                            <Pressable
                                accessibilityRole="button"
                                onPress={() => details.setDeleteDialogVisible(true)}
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
                visible={details.isDeleteDialogVisible}
                title="Изтриване на вещ"
                message={`Сигурни ли сте, че искате да изтриете „${item.name}“?`}
                onCancel={details.closeDeleteDialog}
                onConfirm={details.handleDeleteItem}
            />
        </View>
    );
}

