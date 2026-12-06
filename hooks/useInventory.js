import { useCallback, useMemo, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { getAllItems } from '../services/itemRequester';

function getCreatedAtTime(item) {
    if (item.createdAt?.toMillis) {
        return item.createdAt.toMillis();
    }
    if (typeof item.createdAt?.seconds === 'number') {
        return item.createdAt.seconds * 1000;
    }

    const date = new Date(item.createdAt);
    return Number.isNaN(date.getTime()) ? 0 : date.getTime();
}

export function useInventory() {
    const [search, setSearch] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('Всички');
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
            setItems(await getAllItems());
        } catch (error) {
            setLoadError(error?.message || 'Вещите не можаха да бъдат заредени.');
        } finally {
            setIsLoading(false);
            setIsRefreshing(false);
        }
    }, []);

    useFocusEffect(
        useCallback(() => {
            loadItems();
        }, [loadItems]),
    );

    const categories = useMemo(
        () => ['Всички', ...new Set(items.map((item) => item.category).filter(Boolean))],
        [items],
    );
    const filteredItems = useMemo(() => {
        const query = search.trim().toLocaleLowerCase('bg-BG');

        return items.filter((item) => {
            const matchesCategory =
                selectedCategory === 'Всички' || item.category === selectedCategory;
            const matchesSearch =
                !query ||
                [item.name, item.category, item.store]
                    .filter(Boolean)
                    .some((value) =>
                        value.toLocaleLowerCase('bg-BG').includes(query),
                    );

            return matchesCategory && matchesSearch;
        }).sort((first, second) =>
            getCreatedAtTime(second) - getCreatedAtTime(first),
        );
    }, [items, search, selectedCategory]);

    return {
        search,
        setSearch,
        selectedCategory,
        setSelectedCategory,
        items,
        isLoading,
        isRefreshing,
        loadError,
        loadItems,
        categories,
        filteredItems,
    };
}
