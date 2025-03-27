/**
 * Makes a fetch request with FormData for file uploads
 */
export async function fileUpload(url: string, formData: FormData, method: string = "POST"): Promise<any> {
  try {
    const response = await fetch(url, {
      method,
      body: formData,
      credentials: "include",
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText || response.statusText);
    }

    return await response.json();
  } catch (error) {
    console.error("File upload error:", error);
    throw error;
  }
}
