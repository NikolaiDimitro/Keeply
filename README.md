# Keeply

Keeply is a mobile inventory app for tracking personal belongings, purchase details, warranties, and related documents. The app interface is in Bulgarian, and each signed-in user's inventory is stored in Firebase.

## Download the Android APK

**[Download Keeply v1.0.0 (.apk)](https://github.com/NikolaiDimitro/Keeply/releases/download/v1.0.0/application-7fa1dc34-6225-459b-8c3f-1c2c239c9460.apk)** · [View the release](https://github.com/NikolaiDimitro/Keeply/releases/tag/v1.0.0)

On Android, allow installation from your browser or file manager if the device asks for permission.

## Functional Guide

### 1. Project Overview

- **Application name:** Keeply
- **Category / topic:** Productivity — personal inventory and warranty tracking

**Main purpose:** Keeply helps users keep an organized record of their belongings, including purchase details, warranty periods, notes, and supporting documents. It makes it easier to find item information and reference purchase or warranty files when needed.

### 2. User Access & Permissions

#### Guest (not authenticated)

Guests can access the welcome screen, Login, and Registration screens. They cannot access the inventory, item details, profile, or other signed-in screens.

#### Authenticated user

Signed-in users can access the **Начало (Home)**, **Инвентар (Inventory)**, and **Профил (Profile)** tabs. They can view item details, create and edit items, replace item attachments, delete items, change their profile name or password, and sign out.

### 3. Authentication & Session Handling

#### Authentication flow

1. When the app starts, the authentication provider displays a loading screen while Firebase restores the current authentication state.
2. The provider listens for Firebase Auth state changes. The root navigator shows the guest authentication tabs when signed out and the main app tabs when signed in.
3. A user can register with a name, email, and password or sign in with email and password. Successful registration also saves the display name to the Firebase profile.
4. On logout, Firebase signs the user out; the authentication state listener switches the app back to the guest screens.

#### Session persistence

Firebase Authentication uses React Native persistence backed by AsyncStorage. On restart, Firebase restores the session and the authentication listener selects the appropriate navigator automatically.

### 4. Navigation Structure

#### Root navigation logic

The root Stack Navigator conditionally renders either the authentication navigator or the signed-in main tabs based on Firebase authentication state. Internal app screens are only registered in the signed-in branch.

#### Main navigation

The signed-in app has three bottom tabs: **Начало (Home)**, **Инвентар (Inventory)**, and **Профил (Profile)**.

#### Nested navigation

The Home and Inventory tabs each contain a Stack Navigator:

- **Home stack:** dashboard, item details, and item edit.
- **Inventory stack:** inventory list, item details, create item, and edit item.

The authentication area also uses tabs for the welcome screen, Login, and Registration.

### 5. List → Details Flow

#### List / overview screen

The Inventory screen displays the signed-in user's items, ordered with the most recently added first. Users can pull down to refresh, search by item name/category/store, filter by category, open an item, or start creating one. The Home dashboard also shows item/category summaries and recently added items.

#### Details screen

Selecting an item from the Inventory list or Home dashboard opens its Details screen. Navigation passes the complete item object as the `item` route parameter, including its Firestore document ID and saved item fields. From Details, the user can edit the item or confirm its deletion.

### 6. Data Source & Backend

**Backend type:** Real backend — Firebase.

Firebase Authentication manages user accounts. Cloud Firestore stores inventory records in `users/{uid}/items`, and Firebase Storage stores uploaded attachments under the signed-in user's item path. The app uses live Firebase data; the legacy sample data in `temporaryData/` is not imported by the app.

### 7. Data Operations (CRUD)

#### Read (GET)

The Home dashboard and Inventory screen fetch the current user's records from Firestore when opened. Pull-to-refresh on the Inventory list reloads the records. Loading, error, and empty states are shown in the UI.

#### Create (POST)

The user opens **Добави (Add)** from the Inventory screen or Home dashboard, completes the required item form, and saves it. Optional attachments are uploaded to Firebase Storage and their metadata is saved with the item. On success, the app returns to the Inventory list, which reloads its data when focused.

#### Update / Delete (mutation)

- **Update:** The user opens an item's Details screen, selects **Промени вещта (Edit)**, changes the form, and saves. Firestore is updated and the app replaces the Details screen with the updated item.
- **Delete:** The user selects **Изтрий вещта (Delete)** and confirms. The Firestore item is deleted and the app returns to the Inventory list, which reloads when focused.

### 8. Forms

The app includes these forms:

- **Registration:** display name, email, password, and password confirmation.
- **Login:** email and password.
- **Create item:** item name, category, price, purchase date, warranty duration, store, optional location and notes, importance switch, and optional attachments.
- **Edit item:** editable item fields, purchase/warranty dates, and optional replacement attachments.
- **Profile:** change display name and change password.

Create and edit forms use a native date picker; the Create form also uses an importance Switch. Forms use keyboard-aware layouts; app screens also use safe-area support and a configured status bar.

### 9. Validation Rules

- **Item name:** required.
- **Category:** required.
- **Price:** required, must be a valid number, and must be zero or greater.
- **Purchase date:** required and cannot be in the future.
- **Warranty duration:** required, must be a whole number, and must be greater than zero.
- **Store:** required.
- **Registration name:** required and at least 6 characters.
- **Registration email:** required; Firebase validates the email format.
- **Password:** required, at least 6 characters, and must match the confirmation.
- **Attachments:** only PDF, JPEG, PNG, and HEIC files are accepted; each file must be smaller than 10 MB.

### 10. Native Device Features

**Used native feature:** Document Picker (Expo DocumentPicker).

The Create and Edit item forms open the device's document picker. Users can select PDF receipts, invoices, warranty cards, or supported images. Keeply validates each file, uploads it to Firebase Storage, and displays saved attachments on the item Details screen so they can be opened later.

### 11. Typical User Flow

1. Register or sign in; Firebase restores the session automatically on later app launches.
2. Review the Home dashboard or open **Инвентар** and refresh/search/filter the item list.
3. Add an item with its purchase and warranty details, optionally attaching a receipt or image.
4. Open an item to review its details and document, then edit or delete it if needed; manage the account or sign out from **Профил**.

### 12. Error & Edge Case Handling

- **Authentication:** Required-field validation and Firebase authentication errors are shown on the Login and Registration screens. The app displays a loading screen while the initial authentication state is checked.
- **Network / data operations:** Inventory and Home show loading and error states when records cannot be fetched. Create and Edit report save failures, and Delete reports a failure instead of navigating away as if it succeeded.
- **Empty or missing data:** Empty inventory and no-search-results states are shown with guidance. Optional item fields show a fallback when empty; missing attachment URLs are reported to the user.

## Technology

- React Native 0.88.1 and Expo SDK 58
- React Navigation 7 (bottom tabs and stack navigators)
- Firebase Authentication, Cloud Firestore, and Firebase Storage
- Expo DocumentPicker
- `@react-native-community/datetimepicker`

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
