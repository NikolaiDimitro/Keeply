import { useLoggedInHome } from '../hooks/useLoggedInHome';
import {
    ActivityIndicator,
    Pressable,
    RefreshControl,
    ScrollView,
    Text,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { loggedInHomeStyles as styles } from '../styles/loggedInHome';
export default function LoggedInHome() {
    const insets = useSafeAreaInsets();
    const home = useLoggedInHome();

    return (
        <ScrollView
            contentContainerStyle={[
                styles.content,
                { paddingBottom: styles.content.paddingBottom + insets.bottom },
            ]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            refreshControl={
                <RefreshControl
                    onRefresh={() => home.loadItems(true)}
                    refreshing={home.isRefreshing}
                    tintColor="#258458"
                />
            }
        >
            <View style={styles.greeting}>
                <View>
                    <Text style={styles.eyebrow}>ТВОЯТ ЛИЧЕН ИНВЕНТАР</Text>
                    <Text style={styles.title}>Здравей!</Text>
                    <Text style={styles.subtitle}>
                        Всичко важно, подредено на едно място.
                    </Text>
                </View>
                <Pressable
                    accessibilityLabel="Профил"
                    accessibilityRole="button"
                    onPress={home.openProfile}
                    style={styles.avatar}
                >
                    <Text style={styles.avatarText}>{home.avatarInitial}</Text>
                </Pressable>
            </View>

            <View style={styles.summaryCard}>
                <View style={styles.summaryTop}>
                    <View>
                        <Text style={styles.summaryLabel}>Общо вещи</Text>
                        <Text style={styles.summaryCount}>
                            {home.items.length}
                        </Text>
                    </View>
                    <Pressable
                        accessibilityRole="button"
                        onPress={home.openInventory}
                        style={styles.summaryBadge}
                    >
                        <Text style={styles.summaryBadgeText}>Моят инвентар</Text>
                    </Pressable>
                </View>
                <View style={styles.summaryDivider} />
                <Text style={styles.summaryFootnote}>
                    {home.categories.length
                        ? `Разпределени в ${home.categories.length} категории`
                        : 'Все още нямаш добавени вещи'}
                </Text>
            </View>

            {home.isLoading ? (
                <View style={styles.emptyState}>
                    <ActivityIndicator color="#258458" />
                </View>
            ) : null}

            {home.loadError ? (
                <View style={styles.emptyState}>
                    <Text style={styles.emptyStateText}>{home.loadError}</Text>
                </View>
            ) : null}

            <View style={styles.sectionHeading}>
                <Text style={styles.sectionTitle}>Категории</Text>
                <Text style={styles.sectionHint}>{home.categories.length} общо</Text>
            </View>

            {home.categories.length > 0 ? (
                <ScrollView
                    horizontal
                    keyboardShouldPersistTaps="handled"
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.categoryList}
                >
                    {home.categories.map((category) => (
                        <View key={category.name} style={styles.categoryCard}>
                            <View
                                style={[
                                    styles.categoryMark,
                                    { backgroundColor: category.color },
                                ]}
                            >
                                <Text style={styles.categoryMarkText}>
                                    {category.mark}
                                </Text>
                            </View>
                            <Text style={styles.categoryName}>
                                {category.name}
                            </Text>
                            <Text style={styles.categoryCount}>
                                {category.count}
                            </Text>
                        </View>
                    ))}
                </ScrollView>
            ) : (
                <View style={styles.emptyState}>
                    <Text style={styles.emptyStateText}>
                        Категориите ти ще се появят тук.
                    </Text>
                </View>
            )}

            <View style={styles.sectionHeading}>
                <Text style={styles.sectionTitle}>Последно добавени</Text>
                <Pressable
                    accessibilityRole="button"
                    hitSlop={8}
                    onPress={home.openInventory}
                >
                    <Text style={styles.sectionHint}>Виж всички</Text>
                </Pressable>
            </View>

            {home.recentItems.length > 0 ? (
                <View style={styles.itemsList}>
                    {home.recentItems.map((item, index) => (
                        <Pressable
                            accessibilityRole="button"
                            key={item.docId || `${item.name}-${index}`}
                            onPress={() => home.navigation.navigate('Details', { item })}
                            style={[
                                styles.itemRow,
                                index === home.recentItems.length - 1 &&
                                styles.lastItemRow,
                            ]}
                        >
                            <View
                                style={[
                                    styles.itemMark,
                                    {
                                        backgroundColor:
                                            home.categories.find(
                                                (category) => category.name === item.category,
                                            )?.color || '#EEF2FF',
                                    },
                                ]}
                            >
                                <Text style={styles.itemMarkText}>
                                    {item.category?.charAt(0).toLocaleUpperCase('bg-BG') || '•'}
                                </Text>
                            </View>
                            <View style={styles.itemDetails}>
                                <Text style={styles.itemName}>{item.name}</Text>
                                <Text style={styles.itemMeta}>
                                    {[item.category, item.store].filter(Boolean).join(' · ') ||
                                        'Без допълнителна информация'}
                                </Text>
                            </View>
                            <Text style={styles.itemArrow}>›</Text>
                        </Pressable>
                    ))}
                </View>
            ) : (
                <View style={styles.emptyState}>
                    <Text style={styles.emptyStateText}>
                        Все още нямаш добавени вещи.
                    </Text>
                </View>
            )}

            <Pressable
                accessibilityRole="button"
                style={styles.addButton}
                onPress={() => home.navigation.navigate('Inventory', {
                    screen: 'Create',
                })}
            >
                <Text style={styles.addButtonText}>＋</Text>
                <Text style={styles.addButtonLabel}>Добави вещ</Text>
            </Pressable>
        </ScrollView>
    );
}
