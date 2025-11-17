import { createDocument, getDocument } from './firestore'

export type ShareType = 'date' | 'rgb' | 'week' | 'image'

export interface ShareData {
  type: ShareType
  data: any
  createdAt: Date
}

export const createShareLink = async (type: ShareType, data: any): Promise<string> => {
  const shareData: ShareData = {
    type,
    data,
    createdAt: new Date(),
  }
  
  const shareId = await createDocument('sharedItems', shareData)
  return `${window.location.origin}/share/${shareId}`
}

export const getSharedItem = async (shareId: string): Promise<ShareData | null> => {
  return await getDocument<ShareData>('sharedItems', shareId)
}

export const copyToClipboard = async (text: string): Promise<boolean> => {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

