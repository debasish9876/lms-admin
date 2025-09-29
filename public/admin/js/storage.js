import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js"
import {
  getStorage,
  ref,
  uploadBytes,
  getDownloadURL,
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-storage.js"

// Initialize Firebase App B (Storage only)
const storageConfig = {
  apiKey: "AIzaSyDZvae_8rFGKRfZlWbAAn2WQKNYbYW1aW4",
  authDomain: "getintouch-88b5a.firebaseapp.com",
  projectId: "getintouch-88b5a",
  storageBucket: "getintouch-88b5a.firebasestorage.app",
  messagingSenderId: "274939556058",
  appId: "1:274939556058:web:4ffbb840025537541035e3",
  measurementId: "G-0E70P44MP7",
}

const appStorage = initializeApp(storageConfig, "storage")
const storage = getStorage(appStorage)

/**
 * Upload file to Firebase Storage (Project B)
 * @param {File} file - File to upload
 * @param {string} path - Storage path (e.g., 'courses/image.jpg')
 * @returns {Promise<string>} Download URL
 */
export async function uploadFile(file, path) {
  const storageRef = ref(storage, path)
  const snapshot = await uploadBytes(storageRef, file)
  const downloadURL = await getDownloadURL(snapshot.ref)
  return downloadURL
}
