import { ref, uploadBytes, getDownloadURL, deleteObject, UploadResult } from 'firebase/storage'
import { storage } from './firebase'

export const uploadFile = async (
  file: File,
  path: string,
  metadata?: { contentType?: string; customMetadata?: Record<string, string> }
): Promise<string> => {
  try {
    const storageRef = ref(storage, path)
    const uploadResult: UploadResult = await uploadBytes(storageRef, file, metadata)
    const downloadURL = await getDownloadURL(uploadResult.ref)
    return downloadURL
  } catch (error) {
    throw error
  }
}

export const getFileURL = async (path: string): Promise<string> => {
  try {
    const storageRef = ref(storage, path)
    return await getDownloadURL(storageRef)
  } catch (error) {
    throw error
  }
}

export const deleteFile = async (path: string): Promise<void> => {
  try {
    const storageRef = ref(storage, path)
    await deleteObject(storageRef)
  } catch (error) {
    throw error
  }
}

