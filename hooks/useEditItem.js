import { useEffect, useState } from 'react';
import { Alert, BackHandler, Platform } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import {
    deleteItemAttachments,
    updateRequest,
    uploadItemAttachments,
} from '../services/itemRequester';
import {
    getAttachmentValidationError,
    inferMimeType,
} from '../utils/attachments';

export function parseDate(value) {
    if (value instanceof Date) {
        return Number.isNaN(value.getTime()) ? null : new Date(value);
    }
    if (value && typeof value.toDate === 'function') {
        const date = value.toDate();
        return Number.isNaN(date.getTime()) ? null : date;
    }
    if (value && typeof value === 'object' && typeof value.seconds === 'number') {
        const date = new Date(value.seconds * 1000);
        return Number.isNaN(date.getTime()) ? null : date;
    }
    if (typeof value === 'number') {
        const date = new Date(value);
        return Number.isNaN(date.getTime()) ? null : date;
    }
    if (typeof value !== 'string') return null;

    const trimmed = value.trim();
    const iso = trimmed.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (iso) {
        const date = new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]));
        if (
            date.getFullYear() === Number(iso[1])
            && date.getMonth() === Number(iso[2]) - 1
            && date.getDate() === Number(iso[3])
        ) return date;
    }

    const localized = trimmed.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})(?:\s*г\.?)?$/i);
    if (localized) {
        const date = new Date(
            Number(localized[3]),
            Number(localized[2]) - 1,
            Number(localized[1]),
        );
        if (
            date.getFullYear() === Number(localized[3])
            && date.getMonth() === Number(localized[2]) - 1
            && date.getDate() === Number(localized[1])
        ) return date;
    }

    const fallback = new Date(trimmed);
    return Number.isNaN(fallback.getTime()) ? null : fallback;
}

function addMonths(date, months) {
    const result = new Date(date);
    const originalDay = result.getDate();
    result.setDate(1);
    result.setMonth(result.getMonth() + months);
    result.setDate(
        Math.min(
            originalDay,
            new Date(result.getFullYear(), result.getMonth() + 1, 0).getDate(),
        ),
    );
    return result;
}

function getWarrantyMonths(item) {
    if (item.warrantyMonths != null) return String(item.warrantyMonths);
    return String(item.warranty || '').match(/^\s*(\d+)/)?.[1] || '';
}

function formatDate(date) {
    return date.toLocaleDateString('bg-BG', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    });
}

export function useEditItem(item, navigation) {
    const [name, setName] = useState(item.name || '');
    const [category, setCategory] = useState(item.category || '');
    const [price, setPrice] = useState(
        item.price == null ? '' : String(item.price).replace(/[^\d,.-]/g, ''),
    );
    const [purchaseDate, setPurchaseDate] = useState(parseDate(item.purchaseDate));
    const [warrantyMonths, setWarrantyMonths] = useState(getWarrantyMonths(item));
    const [store, setStore] = useState(item.store || '');
    const [location, setLocation] = useState(item.location || '');
    const [notes, setNotes] = useState(item.notes || '');
    const [pendingAttachments, setPendingAttachments] = useState([]);
    const [fieldErrors, setFieldErrors] = useState({});
    const [isSaving, setIsSaving] = useState(false);
    const [isPickingDocuments, setIsPickingDocuments] = useState(false);
    const [isPurchaseDatePickerVisible, setPurchaseDatePickerVisible] = useState(false);
    const [isWarrantyEndDatePickerVisible, setWarrantyEndDatePickerVisible] = useState(false);
    const [warrantyEndDateOverride, setWarrantyEndDateOverride] = useState(
        parseDate(item.warrantyEndDate),
    );

    const existingDocuments = [
        ...(Array.isArray(item.attachments) ? item.attachments : []),
        ...(Array.isArray(item.documents) ? item.documents : []),
    ].map((document, index) => {
        const nameValue = typeof document === 'string' ? document : document?.name;
        if (!nameValue) return null;
        const mimeType = typeof document === 'object' ? document?.mimeType : null;
        const isPdf = mimeType === 'application/pdf' || /\.pdf$/i.test(nameValue);
        return {
            id: `existing-${nameValue}-${index}`,
            name: nameValue,
            type: isPdf ? 'PDF' : 'ФАЙЛ',
        };
    }).filter(Boolean);

    const documents = pendingAttachments.length > 0
        ? pendingAttachments.map((file) => ({
            id: file.id,
            name: file.name,
            pendingId: file.id,
            type: file.mimeType === 'application/pdf' ? 'PDF' : 'ФАЙЛ',
        }))
        : existingDocuments;

    const parsedWarrantyMonths = Number(warrantyMonths);
    const calculatedWarrantyEndDate = purchaseDate
        && Number.isSafeInteger(parsedWarrantyMonths)
        && parsedWarrantyMonths > 0
        ? addMonths(purchaseDate, parsedWarrantyMonths)
        : null;
    const warrantyEndDate = warrantyEndDateOverride || calculatedWarrantyEndDate;

    useEffect(() => {
        setPurchaseDate(parseDate(item.purchaseDate));
        setWarrantyMonths(getWarrantyMonths(item));
        setWarrantyEndDateOverride(parseDate(item.warrantyEndDate));
    }, [
        item.docId,
        item.purchaseDate,
        item.warranty,
        item.warrantyEndDate,
        item.warrantyMonths,
    ]);

    function goToInventory() {
        navigation.getParent()?.navigate('Inventory', {
            screen: 'InventorList',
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

    function handleWarrantyMonthsChange(value) {
        setWarrantyMonths(value.replace(/\D/g, ''));
        setWarrantyEndDateOverride(null);
        clearFieldError('warrantyMonths');
    }

    function handlePurchaseDateChange(_, selectedDate) {
        if (selectedDate) {
            setPurchaseDate(selectedDate);
            setWarrantyEndDateOverride(null);
            clearFieldError('purchaseDate');
        }
        if (Platform.OS === 'android') {
            setPurchaseDatePickerVisible(false);
        }
    }

    function handleWarrantyEndDateChange(_, selectedDate) {
        if (selectedDate) setWarrantyEndDateOverride(selectedDate);
        if (Platform.OS === 'android') {
            setWarrantyEndDatePickerVisible(false);
        }
    }

    function clearFieldError(field) {
        setFieldErrors((current) => {
            if (!current[field]) return current;
            const next = { ...current };
            delete next[field];
            return next;
        });
    }

    async function handlePickDocuments() {
        setIsPickingDocuments(true);
        try {
            const result = await DocumentPicker.getDocumentAsync({
                type: '*/*',
                multiple: true,
                copyToCacheDirectory: true,
            });
            if (result.canceled) return;

            const createdAt = Date.now();
            const selectedFiles = result.assets.map((asset, index) => ({
                id: `${createdAt}-${index}-${asset.uri}`,
                uri: asset.uri,
                name: asset.name,
                mimeType: inferMimeType(asset),
                size: asset.size ?? null,
            }));
            const attachmentError = selectedFiles
                .map(getAttachmentValidationError)
                .find(Boolean);
            if (attachmentError) {
                Alert.alert('Грешка', attachmentError);
                return;
            }
            setPendingAttachments((current) => [...current, ...selectedFiles]);
        } catch (error) {
            console.error('Could not select document:', error);
            Alert.alert('Грешка', 'Файлът не можа да бъде прикачен.');
        } finally {
            setIsPickingDocuments(false);
        }
    }

    async function handleSave() {
        if (isSaving || isPickingDocuments) return;

        const normalizedPrice = price.trim().replace(',', '.');
        const parsedPrice = Number(normalizedPrice);
        const errors = {};
        if (!name.trim()) errors.name = 'Името на вещта е задължително.';
        if (!category.trim()) errors.category = 'Категорията е задължителна.';
        if (!normalizedPrice || !Number.isFinite(parsedPrice) || parsedPrice < 0) {
            errors.price = 'Въведи валидна цена, равна или по-голяма от 0.';
        }
        if (!purchaseDate) {
            errors.purchaseDate = 'Избери дата на покупка.';
        } else if (purchaseDate > new Date()) {
            errors.purchaseDate = 'Датата на покупка не може да бъде в бъдещето.';
        }
        if (
            !warrantyMonths.trim()
            || !Number.isSafeInteger(parsedWarrantyMonths)
            || parsedWarrantyMonths <= 0
        ) {
            errors.warrantyMonths = 'Въведи цял брой месеци на гаранцията, по-голям от 0.';
        }
        if (!store.trim()) errors.store = 'Магазинът е задължителен.';

        setFieldErrors(errors);
        if (Object.keys(errors).length > 0) return;

        const attachmentError = pendingAttachments
            .map(getAttachmentValidationError)
            .find(Boolean);
        if (attachmentError) {
            Alert.alert('Грешка', attachmentError);
            return;
        }
        if (!item.docId) {
            Alert.alert('Грешка', 'Не може да бъде намерен записът на тази вещ.');
            return;
        }

        setIsSaving(true);
        let uploadedAttachments = [];
        let itemSaved = false;

        try {
            uploadedAttachments = pendingAttachments.length > 0
                ? await uploadItemAttachments(item.docId, pendingAttachments)
                : [];
            const updatedItem = {
                name: name.trim(),
                category: category.trim(),
                price: parsedPrice,
                purchaseDate,
                warrantyMonths: parsedWarrantyMonths,
                warranty: `${parsedWarrantyMonths} ${parsedWarrantyMonths === 1 ? 'месец' : 'месеца'}`,
                warrantyEndDate,
                store: store.trim(),
                location: location.trim(),
                notes: notes.trim(),
                ...(pendingAttachments.length > 0
                    ? { attachments: uploadedAttachments, documents: [] }
                    : {}),
            };

            await updateRequest(item.docId, updatedItem);
            itemSaved = true;

            let oldAttachmentsCleanupFailed = false;
            if (pendingAttachments.length > 0 && Array.isArray(item.attachments)) {
                try {
                    await deleteItemAttachments(item.attachments);
                } catch (error) {
                    console.error('Could not delete replaced attachments:', error);
                    oldAttachmentsCleanupFailed = true;
                }
            }

            navigation.replace('Details', {
                item: {
                    ...item,
                    ...updatedItem,
                    purchaseDate: formatDate(updatedItem.purchaseDate),
                    warrantyEndDate: formatDate(updatedItem.warrantyEndDate),
                },
            });
            if (oldAttachmentsCleanupFailed) {
                Alert.alert(
                    'Промените са запазени',
                    'Новите документи са запазени, но старите файлове не успяха да бъдат изтрити от хранилището.',
                );
            }
        } catch (error) {
            if (!itemSaved && uploadedAttachments.length > 0) {
                try {
                    await deleteItemAttachments(uploadedAttachments);
                } catch (cleanupError) {
                    console.error('Could not clean up uploaded attachments:', cleanupError);
                }
            }
            console.error('Could not update item:', error);
            Alert.alert(
                itemSaved ? 'Промените са запазени' : 'Грешка',
                itemSaved
                    ? 'Вещта е обновена, но екранът не можа да се отвори.'
                    : 'Промените не бяха запазени. Опитай отново.',
            );
        } finally {
            setIsSaving(false);
        }
    }

    function removePendingAttachment(pendingId) {
        setPendingAttachments((current) =>
            current.filter((document) => document.id !== pendingId),
        );
    }

    return {
        name, setName,
        category, setCategory,
        price, setPrice,
        purchaseDate,
        warrantyMonths,
        store, setStore,
        location, setLocation,
        notes, setNotes,
        documents,
        pendingAttachments,
        fieldErrors,
        isSaving,
        isPickingDocuments,
        isPurchaseDatePickerVisible,
        setPurchaseDatePickerVisible,
        isWarrantyEndDatePickerVisible,
        setWarrantyEndDatePickerVisible,
        warrantyEndDate,
        handleWarrantyMonthsChange,
        handlePurchaseDateChange,
        handleWarrantyEndDateChange,
        clearFieldError,
        handlePickDocuments,
        handleSave,
        removePendingAttachment,
        goToInventory,
    };
}
