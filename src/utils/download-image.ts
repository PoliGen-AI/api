export async function downloadImage(url: string): Promise<Buffer> {
  try {
    const response = await fetch(url)
    if(!response.ok) {
      throw new Error(`Failed to download image: ${response.statusText}`)
    }

    const arrayBuffer = await response.arrayBuffer()
    return Buffer.from(arrayBuffer)
  } catch (error) {
    throw new Error(`Failed to download image: ${error}`)
  }
}