import { del } from "@vercel/blob"

export async function deleteImage(url: string): Promise<void> {
  if(!url || url.trim().length === 0) {
    throw new Error("Invalid image URL")
  }

  try {
    await del(url, {
      token: process.env.BLOB_READ_WRITE_TOKEN!,
    })
  } catch (error) {
    if(error instanceof Error) {
      throw new Error(`Failed to delete image: ${error.message}`)
    }
    throw new Error(`Failed to delete image: ${error}`)
  }
}

