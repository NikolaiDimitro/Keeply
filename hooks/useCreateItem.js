import { useEffect, useRef, useState } from 'react';
import { Alert, Platform } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import {
    addRequest,
    createItemId,
    uploadItemAttachments,
} from '../services/itemRequester';
import {
    getAttachmentValidationError,
    inferMimeType,
} from '../utils/attachments';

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

function getSaveErrorMessage(error) {
    if (error?.code === 'permission-denied') {
        return 'Нямаш права да запазиш вещта. Провери правилата за достъп във Firestore.';
    }

    if (error?.code === 'unauthenticated') {
        return 'Сесията ти е изтекла. Влез отново и опитай пак.';
    }

    if (error?.code === 'unavailable') {
        return 'Услугата временно не е достъпна. Провери интернет връзката и опитай пак.';
    }

    if (error instanceof Error && error.message) {
        return `Вещта не можа да бъде запазена: ${error.message}`;
    }

    return 'Вещта не можа да бъде запазена. Опитай отново.';
}

export function useCreateItem(navigation) {
    const [isImportant, setIsImportant] = useState(false);
    const [attachments, setAttachments] = useState([]);
    const [itemName, setItemName] = useState('');
    const [category, setCategory] = useState('');
    const [price, setPrice] = useState('');
    const [purchaseDate, setPurchaseDate] = useState(null);
    const [warrantyMonths, setWarrantyMonths] = useState('');
    const [store, setStore] = useState('');
    const [location, setLocation] = useState('');
    const [notes, setNotes] = useState('');
    const [fieldErrors, setFieldErrors] = useState({});
    const [submitError, setSubmitError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [activeDatePicker, setActiveDatePicker] = useState(null);

    const isSubmittingRef = useRef(false);
    const fieldErrorTimersRef = useRef({});
    const submitErrorTimerRef = useRef(null);
    const validationFallbackTimerRef = useRef(null);

    const warrantyEndDate = purchaseDate && Number(warrantyMonths) > 0
        ? addMonths(purchaseDate, Number(warrantyMonths))
        : null;

    function clearTimers() {
        Object.values(fieldErrorTimersRef.current).forEach(clearTimeout);
        fieldErrorTimersRef.current = {};

        if (submitErrorTimerRef.current) {
            clearTimeout(submitErrorTimerRef.current);
            submitErrorTimerRef.current = null;
        }

        if (validationFallbackTimerRef.current) {
            clearTimeout(validationFallbackTimerRef.current);
            validationFallbackTimerRef.current = null;
        }
    }

    useEffect(() => clearTimers, []);

    function clearFieldError(field) {
        setSubmitError('');

        if (submitErrorTimerRef.current) {
            clearTimeout(submitErrorTimerRef.current);
            submitErrorTimerRef.current = null;
        }

        if (fieldErrorTimersRef.current[field]) {
            clearTimeout(fieldErrorTimersRef.current[field]);
            delete fieldErrorTimersRef.current[field];
        }

        setFieldErrors((current) => {
            if (!current[field]) {
                return current;
            }

            const next = { ...current };
            delete next[field];
            return next;
        });
    }

    function scheduleFieldErrorsClear(errors) {
        Object.values(fieldErrorTimersRef.current).forEach(clearTimeout);
        fieldErrorTimersRef.current = {};

        Object.keys(errors).forEach((field) => {
            fieldErrorTimersRef.current[field] = setTimeout(() => {
                setFieldErrors((current) => {
                    if (!current[field]) {
                        return current;
                    }

                    const next = { ...current };
                    delete next[field];
                    return next;
                });
                delete fieldErrorTimersRef.current[field];
            }, 3000);
        });
    }

    function scheduleSubmitErrorClear(message) {
        setSubmitError(message);

        if (submitErrorTimerRef.current) {
            clearTimeout(submitErrorTimerRef.current);
        }

        submitErrorTimerRef.current = setTimeout(() => {
            setSubmitError('');
            submitErrorTimerRef.current = null;
        }, 3000);
    }

    function scheduleValidationFallbackClear() {
        if (validationFallbackTimerRef.current) {
            clearTimeout(validationFallbackTimerRef.current);
        }

        validationFallbackTimerRef.current = setTimeout(() => {
            setFieldErrors({});
            setSubmitError('');
            validationFallbackTimerRef.current = null;
        }, 3000);
    }

    function addAttachments(files) {
        const createdAt = Date.now();
        setAttachments((current) => [
            ...current,
            ...files.map((file, index) => ({
                ...file,
                id: `${createdAt}-${index}-${file.uri}`,
            })),
        ]);
    }

    async function pickDocument() {
        try {
            const result = await DocumentPicker.getDocumentAsync({
                type: '*/*',
                multiple: true,
                copyToCacheDirectory: true,
            });

            if (!result.canceled) {
                addAttachments(
                    result.assets.map((asset) => ({
                        uri: asset.uri,
                        name: asset.name,
                        mimeType: inferMimeType(asset),
                        size: asset.size ?? null,
                    })),
                );
            }
        } catch (error) {
            console.error('Could not select document:', error);
            Alert.alert('Грешка', 'Файлът не можа да бъде прикачен.');
        }
    }

    function removeAttachment(id) {
        setAttachments((current) => current.filter((file) => file.id !== id));
    }

    function openDatePicker(field) {
        setActiveDatePicker(field);
    }

    function handleDateChange(_, selectedDate) {
        if (selectedDate) {
            setPurchaseDate(selectedDate);
            clearFieldError('purchaseDate');
        }

        if (Platform.OS === 'android') {
            setActiveDatePicker(null);
        }
    }

    async function handleSaveItem() {
        if (isSubmittingRef.current) {
            return;
        }

        setSubmitError('');
        const normalizedPrice = price.trim().replace(',', '.');
        const parsedPrice = normalizedPrice ? Number(normalizedPrice) : null;
        const parsedWarrantyMonths = warrantyMonths ? Number(warrantyMonths) : null;
        const errors = {};

        if (!itemName.trim()) {
            errors.itemName = 'Името на вещта е задължително.';
        }

        if (!category.trim()) {
            errors.category = 'Категорията е задължителна.';
        }

        if (!normalizedPrice) {
            errors.price = 'Цената е задължителна.';
        } else if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
            errors.price = 'Въведи валидна цена, равна или по-голяма от 0.';
        }

        if (!purchaseDate) {
            errors.purchaseDate = 'Датата на покупка е задължителна.';
        } else if (purchaseDate > new Date()) {
            errors.purchaseDate = 'Датата не може да бъде в бъдещето.';
        }

        if (!warrantyMonths) {
            errors.warrantyMonths = 'Срокът на гаранцията е задължителен.';
        } else if (
            !Number.isSafeInteger(parsedWarrantyMonths) ||
            parsedWarrantyMonths <= 0
        ) {
            errors.warrantyMonths = 'Въведи цял брой месеци, по-голям от 0.';
        }

        if (!store.trim()) {
            errors.store = 'Магазинът е задължителен.';
        }

        if (Object.keys(errors).length > 0) {
            setFieldErrors(errors);
            scheduleFieldErrorsClear(errors);
            scheduleSubmitErrorClear('Поправи полетата, отбелязани с грешка.');
            scheduleValidationFallbackClear();
            return;
        }

        isSubmittingRef.current = true;
        setIsSubmitting(true);

        try {
            const attachmentError = attachments
                .map(getAttachmentValidationError)
                .find(Boolean);

            if (attachmentError) {
                throw new Error(attachmentError);
            }

            const itemId = createItemId();
            const uploadedAttachments = attachments.length > 0
                ? await uploadItemAttachments(itemId, attachments)
                : [];

            await addRequest({
                name: itemName.trim(),
                category: category.trim(),
                price: parsedPrice,
                purchaseDate,
                warrantyMonths: parsedWarrantyMonths,
                warrantyEndDate,
                store: store.trim(),
                location: location.trim(),
                notes: notes.trim(),
                isImportant,
                attachments: uploadedAttachments,
                createdAt: new Date(),
            }, itemId);

            clearTimers();
            navigation.getParent()?.navigate('Inventory', {
                screen: 'InventorList',
            });
        } catch (error) {
            console.error('Could not save item:', error);
            setFieldErrors({});
            scheduleSubmitErrorClear(getSaveErrorMessage(error));
        } finally {
            isSubmittingRef.current = false;
            setIsSubmitting(false);
        }
    }

    return {
        activeDatePicker,
        attachments,
        category,
        fieldErrors,
        handleDateChange,
        handleSaveItem,
        isImportant,
        isSubmitting,
        itemName,
        location,
        notes,
        openDatePicker,
        pickDocument,
        price,
        purchaseDate,
        removeAttachment,
        setActiveDatePicker,
        setCategory,
        setIsImportant,
        setItemName,
        setLocation,
        setNotes,
        setPrice,
        setPurchaseDate,
        setStore,
        setWarrantyMonths,
        clearFieldError,
        store,
        submitError,
        warrantyEndDate,
        warrantyMonths,
    };
}
