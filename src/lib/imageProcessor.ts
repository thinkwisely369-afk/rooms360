/**
 * Processes an image file by cropping it to center and resizing it to target dimensions.
 * Returns the processed image as a WebP Blob.
 */
export const processImage = async (
  file: File,
  targetWidth: number,
  targetHeight: number,
  format: string = "image/webp",
  quality: number = 0.8
): Promise<Blob> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");

        if (!ctx) {
          reject(new Error("Could not get canvas context"));
          return;
        }

        canvas.width = targetWidth;
        canvas.height = targetHeight;

        // Calculate aspect ratios
        const imgAspectRatio = img.width / img.height;
        const targetAspectRatio = targetWidth / targetHeight;

        let sx, sy, sWidth, sHeight;

        if (imgAspectRatio > targetAspectRatio) {
          // Image is wider than target
          sHeight = img.height;
          sWidth = sHeight * targetAspectRatio;
          sy = 0;
          sx = (img.width - sWidth) / 2;
        } else {
          // Image is taller than target
          sWidth = img.width;
          sHeight = sWidth / targetAspectRatio;
          sx = 0;
          sy = (img.height - sHeight) / 2;
        }

        ctx.drawImage(img, sx, sy, sWidth, sHeight, 0, 0, targetWidth, targetHeight);

        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(blob);
            } else {
              reject(new Error("Canvas toBlob failed"));
            }
          },
          format,
          quality
        );
      };
      img.onerror = () => reject(new Error("Image loading failed"));
    };
    reader.onerror = () => reject(new Error("File reading failed"));
  });
};
