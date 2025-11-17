# Firebase Setup Guide

Firebase has been installed and configured in this project. Follow these steps to complete the setup:

## 1. Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project" or select an existing project
3. Follow the setup wizard

## 2. Get Your Firebase Configuration

1. In Firebase Console, click the gear icon ⚙️ next to "Project Overview"
2. Select "Project settings"
3. Scroll down to "Your apps" section
4. Click on the web app icon (</>) or "Add app" if you haven't created one
5. Register your app with a nickname (e.g., "OneTinyTool")
6. Copy the `firebaseConfig` object values

## 3. Create Environment Variables

Create a `.env.local` file in the `frontend` directory with the following:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your-api-key-here
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your-messaging-sender-id
NEXT_PUBLIC_FIREBASE_APP_ID=your-app-id
```

Replace the values with your actual Firebase config values.

## 4. Enable Firebase Services (Optional)

### Authentication
1. Go to Firebase Console → Authentication
2. Click "Get started"
3. Enable sign-in methods you want (Email/Password, Google, etc.)

### Firestore Database
1. Go to Firebase Console → Firestore Database
2. Click "Create database"
3. Start in test mode (or production mode with rules)
4. Choose a location

### Storage
1. Go to Firebase Console → Storage
2. Click "Get started"
3. Start in test mode (or production mode with rules)
4. Choose a location

## 5. Usage Examples

### Authentication
```typescript
import { signUp, signIn, signInWithGoogle, logout } from '@/lib/firebase-auth'

// Sign up
await signUp('user@example.com', 'password123', 'John Doe')

// Sign in
await signIn('user@example.com', 'password123')

// Sign in with Google
await signInWithGoogle()

// Logout
await logout()
```

### Firestore
```typescript
import { createDocument, getDocument, getCollection, where } from '@/lib/firestore'

// Create a document
const id = await createDocument('users', {
  name: 'John Doe',
  email: 'john@example.com'
})

// Get a document
const user = await getDocument('users', id)

// Get collection with query
const users = await getCollection('users', [
  where('email', '==', 'john@example.com'),
  orderBy('createdAt', 'desc'),
  limit(10)
])
```

### Storage
```typescript
import { uploadFile, getFileURL, deleteFile } from '@/lib/firebase-storage'

// Upload a file
const url = await uploadFile(file, 'images/photo.jpg', {
  contentType: 'image/jpeg'
})

// Get file URL
const fileURL = await getFileURL('images/photo.jpg')

// Delete file
await deleteFile('images/photo.jpg')
```

## Files Created

- `lib/firebase.ts` - Firebase initialization and exports
- `lib/firebase-auth.ts` - Authentication helper functions
- `lib/firestore.ts` - Firestore database helper functions
- `lib/firebase-storage.ts` - Storage helper functions

## Security Notes

- Never commit `.env.local` to version control (it's already in `.gitignore`)
- Set up proper Firestore Security Rules in production
- Set up proper Storage Security Rules in production
- Use Firebase App Check for additional security

