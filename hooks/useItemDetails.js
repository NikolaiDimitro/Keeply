import { useCallback, useEffect, useState } from 'react';
import { Alert, BackHandler, Linking } from 'react-native';
import { Gesture } from 'react-native-gesture-handler';
import {
    runOnJS,
    useAnimatedStyle,
    useSharedValue,
    withSpring,
    withTiming,
} from 'react-native-reanimated';
import { deleteRequest } from '../services/itemRequester';

export function useItemDetails(item, navigation) {
    const [isDeleteDialogVisible, setDeleteDialogVisible] = useState(false);
    const deleteDragX = useSharedValue(0);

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

    function closeDeleteDialog() {
        deleteDragX.value = withSpring(0);
        setDeleteDialogVisible(false);
    }

    const goToInventory = useCallback(() => {
        navigation.getParent()?.navigate('Inventory', {
            screen: 'InventorList',
        });
    }, [navigation]);

    useEffect(() => {
        const subscription = BackHandler.addEventListener(
            'hardwareBackPress',
            () => {
                goToInventory();
                return true;
            },
        );
        return () => subscription.remove();
    }, [goToInventory]);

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
        } catch {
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

    return {
        documents,
        isDeleteDialogVisible,
        setDeleteDialogVisible,
        closeDeleteDialog,
        deleteGesture,
        deleteButtonAnimatedStyle,
        handleDeleteItem,
        openDocument,
        getDocumentType,
        isImageDocument,
        goToInventory,
    };
}
