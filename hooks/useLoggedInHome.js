import { useCallback, useContext, useState } from 'react';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { AuthenticatedContext } from '../providers/authProveders';
import { getAllItems } from '../services/itemRequester';

const categoryColors = ['#E9FAF0', '#FFF1E8', '#EEF2FF', '#FFF7D6', '#FCE7F3'];

function getCreatedAtTime(item) {
    if (item.createdAt?.toMillis) {
        return item.createdAt.toMillis();
    }

    const date = item.createdAt?.seconds
        ? new Date(item.createdAt.seconds * 1000)
        : new Date(item.createdAt);

    return Number.isNaN(date.getTime()) ? 0 : date.getTime();
}

export function useLoggedInHome() {
    const navigation = useNavigation();
    const { user, refreshUser } = useContext(AuthenticatedContext);
    const [items, setItems] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [loadError, setLoadError] = useState('');

    const loadItems = useCallback(async (refreshing = false) => {
        if (refreshing) {
            setIsRefreshing(true);
        } else {
            setIsLoading(true);
        }
        setLoadError('');

        try {
            await refreshUser();
            setItems(await getAllItems());
        } catch (error) {
            setLoadError(error?.message || 'Вещите не можаха да бъдат заредени.');
        } finally {
            setIsLoading(false);
            setIsRefreshing(false);
        }
    }, [refreshUser]);

    useFocusEffect(
        useCallback(() => {
            loadItems();
        }, [loadItems]),
    );

    const userLabel = user?.displayName?.trim() || user?.email?.trim() || '?';
    const avatarInitial = userLabel.charAt(0).toLocaleUpperCase('bg-BG');
    const recentItems = [...items]
        .sort((first, second) => getCreatedAtTime(second) - getCreatedAtTime(first))
        .slice(0, 3);
    const categories = Array.from(
        items.reduce((categoryMap, item) => {
            if (!item.category) {
                return categoryMap;
            }

            const category = categoryMap.get(item.category) || {
                name: item.category,
                count: 0,
                color: categoryColors[categoryMap.size % categoryColors.length],
                mark: item.category.charAt(0).toLocaleUpperCase('bg-BG'),
            };
            category.count += 1;
            categoryMap.set(item.category, category);
            return categoryMap;
        }, new Map()).values(),
    );

    function openProfile() {
        const tabNavigation = navigation.getParent();
        if (tabNavigation) {
            tabNavigation.navigate('Profil');
        } else {
            navigation.navigate('Profil');
        }
    }

    function openInventory() {
        navigation.navigate('Inventory', { screen: 'InventorList' });
    }

    return {
        navigation,
        items,
        categories,
        recentItems,
        avatarInitial,
        isLoading,
        isRefreshing,
        loadError,
        loadItems,
        openProfile,
        openInventory,
    };
}
