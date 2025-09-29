import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js"
import {
  getAuth,
  signInWithEmailAndPassword,
  signOut,
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js"
import {
  getFirestore,
  collection,
  doc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  limit,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js"

// Initialize Firebase App A (Firestore + Auth)
const firebaseConfig = {
  apiKey: "AIzaSyCK7gCY98KEabYr9aTECsBPFPP03LBq8LA",
  authDomain: "lms1-f8032.firebaseapp.com",
  projectId: "lms1-f8032",
  storageBucket: "lms1-f8032.firebasestorage.app",
  messagingSenderId: "2020739337",
  appId: "1:2020739337:web:c076cf31c0afcfabcb2bd8",
  measurementId: "G-EN31XDSHZF",
}

const appMain = initializeApp(firebaseConfig, "main")
const auth = getAuth(appMain)
const db = getFirestore(appMain)

// Auth functions
export async function loginAdmin(email, password) {
  const userCredential = await signInWithEmailAndPassword(auth, email, password)
  const user = userCredential.user

  // Store user info in localStorage
  localStorage.setItem(
    "adminUser",
    JSON.stringify({
      uid: user.uid,
      email: user.email,
    }),
  )

  return user
}

export function logoutAdmin() {
  localStorage.removeItem("adminUser")
  return signOut(auth)
}

export function checkAuth() {
  const user = localStorage.getItem("adminUser")
  if (!user) {
    window.location.href = "login.html"
  }
}

export function checkAuthRedirect(isLoginPage = false) {
  const user = localStorage.getItem("adminUser")
  if (isLoginPage && user) {
    window.location.href = "index.html"
  }
}

// Collection count
export async function getCollectionCount(collectionName) {
  const snapshot = await getDocs(collection(db, collectionName))
  return snapshot.size
}

// Users
export async function getAllUsers() {
  const snapshot = await getDocs(collection(db, "users"))
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    createdAt: doc.data().createdAt?.toMillis?.() || null,
  }))
}

export async function getUserTestResults(userId) {
  const snapshot = await getDocs(collection(db, "users", userId, "testResults"))
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    dateAttempted: doc.data().dateAttempted?.toMillis?.() || null,
  }))
}

export async function getRecentTestResults(limitCount = 5) {
  const usersSnapshot = await getDocs(collection(db, "users"))
  const allResults = []

  for (const userDoc of usersSnapshot.docs) {
    const resultsSnapshot = await getDocs(
      query(collection(db, "users", userDoc.id, "testResults"), orderBy("dateAttempted", "desc"), limit(limitCount)),
    )

    resultsSnapshot.docs.forEach((doc) => {
      allResults.push({
        id: doc.id,
        userId: userDoc.id,
        userName: userDoc.data().displayName,
        ...doc.data(),
        dateAttempted: doc.data().dateAttempted?.toMillis?.() || Date.now(),
      })
    })
  }

  return allResults.sort((a, b) => b.dateAttempted - a.dateAttempted).slice(0, limitCount)
}

// Courses
export async function getCourses() {
  const snapshot = await getDocs(collection(db, "courses"))
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    createdAt: doc.data().createdAt?.toMillis?.() || null,
  }))
}

export async function addCourse(data) {
  return addDoc(collection(db, "courses"), {
    ...data,
    createdAt: serverTimestamp(),
  })
}

export async function updateCourse(courseId, data) {
  return updateDoc(doc(db, "courses", courseId), data)
}

export async function deleteCourse(courseId) {
  // Delete all subjects and units first
  const subjectsSnapshot = await getDocs(collection(db, "courses", courseId, "subjects"))
  for (const subjectDoc of subjectsSnapshot.docs) {
    await deleteSubject(courseId, subjectDoc.id)
  }
  return deleteDoc(doc(db, "courses", courseId))
}

// Subjects
export async function getSubjects(courseId) {
  const snapshot = await getDocs(collection(db, "courses", courseId, "subjects"))
  return snapshot.docs
    .map((doc) => ({
      id: doc.id,
      courseId,
      ...doc.data(),
    }))
    .sort((a, b) => (a.order || 0) - (b.order || 0))
}

export async function addSubject(courseId, data) {
  return addDoc(collection(db, "courses", courseId, "subjects"), data)
}

export async function updateSubject(courseId, subjectId, data) {
  return updateDoc(doc(db, "courses", courseId, "subjects", subjectId), data)
}

export async function deleteSubject(courseId, subjectId) {
  // Delete all units first
  const unitsSnapshot = await getDocs(collection(db, "courses", courseId, "subjects", subjectId, "units"))
  for (const unitDoc of unitsSnapshot.docs) {
    await deleteDoc(doc(db, "courses", courseId, "subjects", subjectId, "units", unitDoc.id))
  }
  return deleteDoc(doc(db, "courses", courseId, "subjects", subjectId))
}

// Units
export async function getUnits(courseId, subjectId) {
  const snapshot = await getDocs(collection(db, "courses", courseId, "subjects", subjectId, "units"))
  return snapshot.docs
    .map((doc) => ({
      id: doc.id,
      courseId,
      subjectId,
      ...doc.data(),
    }))
    .sort((a, b) => (a.order || 0) - (b.order || 0))
}

export async function getAllUnits() {
  const units = []
  const coursesSnapshot = await getDocs(collection(db, "courses"))

  for (const courseDoc of coursesSnapshot.docs) {
    const subjectsSnapshot = await getDocs(collection(db, "courses", courseDoc.id, "subjects"))

    for (const subjectDoc of subjectsSnapshot.docs) {
      const unitsSnapshot = await getDocs(collection(db, "courses", courseDoc.id, "subjects", subjectDoc.id, "units"))

      unitsSnapshot.docs.forEach((unitDoc) => {
        units.push({
          id: unitDoc.id,
          courseId: courseDoc.id,
          courseName: courseDoc.data().title,
          subjectId: subjectDoc.id,
          subjectName: subjectDoc.data().title,
          ...unitDoc.data(),
        })
      })
    }
  }

  return units
}

export async function addUnit(courseId, subjectId, data) {
  return addDoc(collection(db, "courses", courseId, "subjects", subjectId, "units"), data)
}

export async function updateUnit(courseId, subjectId, unitId, data) {
  return updateDoc(doc(db, "courses", courseId, "subjects", subjectId, "units", unitId), data)
}

export async function deleteUnit(courseId, subjectId, unitId) {
  return deleteDoc(doc(db, "courses", courseId, "subjects", subjectId, "units", unitId))
}

// Questions
export async function getQuestions(unitId = null) {
  const q = collection(db, "questions")
  const snapshot = await getDocs(q)

  let questions = snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }))

  if (unitId) {
    questions = questions.filter((q) => q.unitId === unitId)
  }

  return questions
}

export async function addQuestion(data) {
  return addDoc(collection(db, "questions"), data)
}

export async function updateQuestion(questionId, data) {
  return updateDoc(doc(db, "questions", questionId), data)
}

export async function deleteQuestion(questionId) {
  return deleteDoc(doc(db, "questions", questionId))
}

// Notifications
export async function getNotifications() {
  const snapshot = await getDocs(query(collection(db, "notifications"), orderBy("createdAt", "desc")))
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    createdAt: doc.data().createdAt?.toMillis?.() || null,
  }))
}

export async function addNotification(data) {
  return addDoc(collection(db, "notifications"), {
    ...data,
    createdAt: serverTimestamp(),
  })
}

export async function updateNotification(notificationId, data) {
  return updateDoc(doc(db, "notifications", notificationId), data)
}

export async function deleteNotification(notificationId) {
  return deleteDoc(doc(db, "notifications", notificationId))
}
