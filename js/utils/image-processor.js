export class ImageProcessor {
    static process(fileOrUrl, options = {}) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                
                // Determine new dimensions
                let width = img.width;
                let height = img.height;
                
                if (options.width && options.width > 0) {
                    width = parseInt(options.width, 10);
                    // Maintain aspect ratio if height isn't explicitly requested
                    if (!options.height) {
                        height = (width / img.width) * img.height;
                    }
                }
                
                if (options.height && options.height > 0) {
                    height = parseInt(options.height, 10);
                    if (!options.width) {
                        width = (height / img.height) * img.width;
                    }
                }
                
                canvas.width = width;
                canvas.height = height;
                
                // Handle mirroring
                if (options.mirror) {
                    ctx.translate(width, 0);
                    ctx.scale(-1, 1);
                }
                
                // Draw image
                ctx.drawImage(img, 0, 0, width, height);
                
                // Handle grayscale
                if (options.grayscale) {
                    const imgData = ctx.getImageData(0, 0, width, height);
                    const data = imgData.data;
                    for (let i = 0; i < data.length; i += 4) {
                        const avg = (data[i] + data[i + 1] + data[i + 2]) / 3;
                        data[i] = avg;     // red
                        data[i + 1] = avg; // green
                        data[i + 2] = avg; // blue
                    }
                    ctx.putImageData(imgData, 0, 0);
                }
                
                // Output
                const quality = options.quality ? parseFloat(options.quality) : 0.8;
                // If the user wants extreme compression, we can use JPEG.
                const format = 'image/jpeg';
                
                const base64 = canvas.toDataURL(format, quality);
                resolve({ base64, width, height });
            };
            
            img.onerror = () => {
                reject(new Error('Failed to load image.'));
            };
            
            if (typeof fileOrUrl === 'string') {
                img.crossOrigin = 'Anonymous'; // Required for external URLs
                img.src = fileOrUrl;
            } else if (fileOrUrl instanceof File) {
                const reader = new FileReader();
                reader.onload = (e) => { img.src = e.target.result; };
                reader.onerror = reject;
                reader.readAsDataURL(fileOrUrl);
            } else {
                reject(new Error('Invalid image source'));
            }
        });
    }
}
