import { put } from "@vercel/blob"

export interface UploadResult {
  url: string;
  pathname: string;
}

export async function uploadImage(buffer: Buffer, userId: string, prompt: string): Promise<UploadResult> {
  if(!buffer || buffer.length === 0) {
    throw new Error("Invalid buffer data")
  }

  const timestamp = Date.now()
  const randomString = Math.random().toString(36).substring(7)
  const sanitizedPrompt = prompt.substring(0, 50).replace(/[^a-z0-9]/gi, '-').toLowerCase()
  const fileName = `${userId}/${timestamp}-${randomString}-${sanitizedPrompt}.jpg`

  try {
    const result = await put(fileName, buffer, {
      access: 'public',
      token: process.env.BLOB_READ_WRITE_TOKEN!,
    })

    return {
      url: result.url,
      pathname: result.pathname,
    }
  } catch (error) {
    if(error instanceof Error) {
      throw new Error(`Failed to upload image: ${error.message}`)
    }
    throw new Error(`Failed to upload image: ${error}`)
  }
}