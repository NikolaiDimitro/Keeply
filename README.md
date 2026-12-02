# Keeply

Keeply is a mobile inventory app for tracking personal belongings, purchase details, warranties, and related documents. The app interface is in Bulgarian, and each signed-in user's inventory is stored in Firebase.

## Download the Android APK

**[Download Keeply v1.0.0 (.apk)](https://github.com/NikolaiDimitro/Keeply/releases/download/v1.0.0/application-7fa1dc34-6225-459b-8c3f-1c2c239c9460.apk)** · [View the release](https://github.com/NikolaiDimitro/Keeply/releases/tag/v1.0.0)

On Android, allow installation from your browser or file manager if the device asks for permission.

## Functional Guide

### Purpose

Keeply keeps information about a user's belongings together: what an item is, where and when it was purchased, its price, warranty period, notes, and supporting documents.

### User flow

1. Register with a name, email, and password, or sign in to an existing account. Firebase keeps the session between app restarts.
2. Browse the home dashboard for item and category summaries, or open **Инвентар** to see all saved items.
3. Pull down on the inventory list to reload items from Firestore. Search by name, category, or store, or filter by category.
4. Choose **Добави** to save an item. Enter its details, select the purchase date, and provide the warranty duration; Keeply calculates the warranty end date.
5. Open an item to view its details and attached files. Edit the item or replace its attachments, or delete it after confirming.
6. Open **Профил** to update the display name or password, or sign out.

## Features

- **Authentication and protected app:** Firebase email/password registration, login, and logout. The app shows the authentication flow when signed out and the main app when signed in; Firebase Auth state is persisted using AsyncStorage.
- **Navigation:** Authentication and signed-in experiences use tab navigation. The main experience includes nested stack navigators for the home and inventory flows, with list-to-detail, create, and edit screens. Item data is passed to detail and edit screens through navigation parameters.
- **Firebase data:** Items are loaded from and saved to the signed-in user's `users/{uid}/items` Cloud Firestore collection. Create, read, update, and delete operations are supported; list and dashboard screens show loading, error, and empty states.
- **Inventory:** Pull-to-refresh, search, category filters, item counts, and recently added items.
- **Item details:** Name, category, price, purchase date, store, optional location and notes, importance flag, warranty duration/end date, and documents.
- **Attachments:** Use the device document picker to attach PDF, JPEG, PNG, or HEIC files (less than 10 MB per file). Files are uploaded to Firebase Storage and can be opened from the item details screen.
- **Forms and validation:** Required item fields are validated. Price must be a non-negative number, purchase date cannot be in the future, and warranty duration must be a positive whole number of months. Registration checks the name, email, password length (at least 6 characters), and password confirmation.
- **Mobile input and layout:** Native date picker, importance switch, keyboard-aware forms, safe-area support, and a configured status bar.

## Technology

- React Native 0.88.1 and Expo SDK 58
- React Navigation 7 (bottom tabs and stack navigators)
- Firebase Authentication, Cloud Firestore, and Firebase Storage
- Expo DocumentPicker
- `@react-native-community/datetimepicker`

The document picker is the app's device-specific feature. Keeply does not currently take photos with the camera or read device location.

## Run Locally

### Prerequisites

- Node.js and npm
- Android device/emulator, or an iOS device/simulator (iOS development requires macOS and Xcode)
- A Firebase project with Email/Password Authentication, Cloud Firestore, and Firebase Storage enabled

### Install and start

```bash
git clone https://github.com/NikolaiDimitro/Keeply.git
cd Keeply
npm install
npm start
```

Follow the Expo CLI prompts to open the app on a configured device or emulator. You can also start a native platform target with:

```bash
npm run android
npm run ios
```

The app's Firebase settings are in `config/firebase.js`. To run a fork with a different Firebase project, replace those settings and configure Authentication, Firestore, Storage, and security rules for that project. Ensure database and storage rules restrict access to each user's own data; client-side navigation is not a security boundary.

Run the linter with:

```bash
npm run lint
```

## Project Structure

```text
components/       Shared UI components
config/           Firebase initialization
navigation/       Authentication, tab, and stack navigators
providers/        Firebase authentication state provider
screens/          Authentication, home, inventory, item, and profile screens
services/         Firebase authentication and item operations
styles/           Shared component styles
temporaryData/    Legacy sample data; not imported by the app
utils/            Attachment validation and shared helpers
```

The app reads and writes live data through Firebase; the legacy sample data in `temporaryData/` is not used by the app.
