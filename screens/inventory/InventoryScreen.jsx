import { useInventory } from '../../hooks/useInventory';
import {
    ActivityIndicator,
    FlatList,
    Pressable,
    Text,
    TextInput,
    View,
} from 'react-native';
import { inventoryStyles as styles } from '../../styles/inventory';
export default function InventoryScreen({ navigation }) {
    const inventory = useInventory();
    const loadingState = inventory.isLoading ? (
        <View style={styles.emptyState}>
            <ActivityIndicator color="#258458" />
        </View>
    ) : inventory.loadError ? (
        <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>Грешка при зареждането</Text>
            <Text style={styles.emptyText}>{inventory.loadError}</Text>
        </View>
    ) : null;

    function renderItem({ item, index }) {
        return (
            <Pressable
                accessibilityRole="button"
                onPress={() => navigation.navigate('Details', { item })}
                style={[
                    styles.itemRow,
                    index === inventory.filteredItems.length - 1 && styles.lastItemRow,
                ]}
            >
                <View style={styles.itemMark}>
                    <Text style={styles.itemMarkText}>
                        {item.category?.charAt(0).toLocaleUpperCase('bg-BG') || '•'}
                    </Text>
                </View>
                <View style={styles.itemDetails}>
                    <Text style={styles.itemName}>{item.name}</Text>
                    <Text style={styles.itemMeta}>
                        {item.category || 'Без категория'}
                    </Text>
                </View>
            </Pressable>
        );
    }

    return (
        <View style={styles.container}>
            <FlatList
                alwaysBounceVertical
                contentContainerStyle={styles.listContent}
                data={inventory.filteredItems}
                keyExtractor={(item, index) => item.docId || `${item.name}-${index}`}
                renderItem={renderItem}
                showsVerticalScrollIndicator={false}
                onRefresh={() => inventory.loadItems(true)}
                refreshing={Boolean(inventory.isRefreshing)}
                ListHeaderComponent={
                    <View style={styles.listHeader}>
                        <Text style={styles.eyebrow}>МОЯТ ИНВЕНТАР</Text>
                        <View style={styles.heading}>
                            <View style={styles.headingTitleGroup}>
                                <Text style={styles.title}>Всички вещи</Text>
                                <Text style={styles.count}>{inventory.items.length}</Text>
                            </View>
                            <Pressable onPress={() => navigation.navigate('Create')}>
                                <View style={styles.headerAddButton}>
                                    <Text style={styles.headerAddButtonText}>＋ Добави</Text>
                                </View>
                            </Pressable>
                        </View>

                        <TextInput
                            accessibilityLabel="Търси вещ"
                            onChangeText={inventory.setSearch}
                            placeholder="Търси по име, категория или място"
                            placeholderTextColor="#8290A5"
                            style={styles.searchInput}
                            value={inventory.search}
                        />

                        {inventory.categories.length > 1 && (
                            <View style={styles.categories}>
                                {inventory.categories.map((category) => {
                                    const isSelected = inventory.selectedCategory === category;
                                    return (
                                        <Pressable
                                            accessibilityRole="button"
                                            accessibilityState={{ selected: isSelected }}
                                            key={category}
                                            onPress={() => inventory.setSelectedCategory(category)}
                                            style={[
                                                styles.categoryChip,
                                                isSelected && styles.selectedCategoryChip,
                                            ]}
                                        >
                                            <Text
                                                style={[
                                                    styles.categoryText,
                                                    isSelected && styles.selectedCategoryText,
                                                ]}
                                            >
                                                {category}
                                            </Text>
                                        </Pressable>
                                    );
                                })}
                            </View>
                        )}
                        {inventory.filteredItems.length > 0 && loadingState}
                    </View>
                }
                ListEmptyComponentStyle={styles.emptyListContent}
                ListEmptyComponent={
                    loadingState || (
                        <View style={styles.emptyState}>
                            <Text style={styles.emptyTitle}>
                                {inventory.items.length ? 'Няма намерени вещи' : 'Все още нямаш вещи'}
                            </Text>
                            <Text style={styles.emptyText}>
                                {inventory.items.length
                                    ? 'Опитай с друга дума или категория.'
                                    : 'Добави първата си вещ, за да я виждаш тук.'}
                            </Text>
                            {!inventory.items.length && (
                                <Pressable
                                    accessibilityRole="button"
                                    onPress={() => navigation.navigate('Create')}
                                    style={styles.addButton}
                                >
                                    <Text style={styles.addButtonText}>＋ Добави вещ</Text>
                                </Pressable>
                            )}
                        </View>
                    )
                }
            />
        </View>
    );
}


