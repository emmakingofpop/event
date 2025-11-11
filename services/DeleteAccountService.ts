import { collection, deleteDoc, doc, getDocs, query, where } from "firebase/firestore";
import { deleteObject, ref } from "firebase/storage";
import { db, storage } from "./firebaseConfig";

/**
 * Supprime l'utilisateur de la collection "users"
 */
const deleteUser = async (uid: string) => {
  try {
    const refUser = doc(db, "users", uid);
    await deleteDoc(refUser);
    return { success: true, message: "Utilisateur supprimé avec succès." };
  } catch (error) {
    console.error("Erreur suppression utilisateur :", error);
    return { success: false, message: "Impossible de supprimer l'utilisateur." };
  }
};

/**
 * Supprime tous les profils appartenant à l'utilisateur
 */
const deleteUserProfiles = async (uid: string) => {
  const profilesQuery = query(collection(db, "profiles"), where("uid", "==", uid));
  const snapshot = await getDocs(profilesQuery);

  for (const docSnap of snapshot.docs) {
    const data = docSnap.data();
    const images: string[] = data.images || [];

    // Supprime les images associées
    for (const imageUrl of images) {
      try {
        const imageRef = ref(storage, imageUrl);
        await deleteObject(imageRef);
      } catch (err) {
        console.warn("Échec suppression image profil:", err);
      }
    }

    await deleteDoc(docSnap.ref);
  }
};

/**
 * Supprime tous les articles appartenant à l'utilisateur
 */
const deleteUserArticles = async (uid: string) => {
  const articlesQuery = query(collection(db, "articles"), where("uid", "==", uid));
  const snapshot = await getDocs(articlesQuery);

  for (const docSnap of snapshot.docs) {
    const data = docSnap.data();
    const images: string[] = data.images || [];

    // Supprime les images associées
    for (const imageUrl of images) {
      try {
        const imageRef = ref(storage, imageUrl);
        await deleteObject(imageRef);
      } catch (err) {
        console.warn("Échec suppression image article:", err);
      }
    }

    await deleteDoc(docSnap.ref);
  }
};

/**
 * 🔹 Fonction principale : supprime TOUTES les données liées à l'utilisateur
 */
export const deleteAccountData = async (uid: string) => {
  try {
    await Promise.all([
      deleteUserProfiles(uid),
      deleteUserArticles(uid),
      deleteUser(uid),
    ]);

    await deleteUser(uid);
    return { success: true, message: "Compte et données supprimés avec succès." };
  } catch (error) {
    console.error("Erreur lors de la suppression complète du compte :", error);
    return { success: false, message: "Impossible de supprimer complètement le compte." };
  }
};
