// As imagens são reduzidas no navegador antes do envio: prints e certificados
// costumam vir enormes, e o corpo da requisição tem teto na Vercel (4,5 MB).
const MAX_SOURCE_BYTES = 20 * 1024 * 1024;
const MAX_DIMENSION = 2000;
const MAX_UPLOAD_BYTES = 2.5 * 1024 * 1024;
export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const loadImage = (file) => new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
        URL.revokeObjectURL(url);
        resolve(image);
    };
    image.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('invalid_image'));
    };
    image.src = url;
});

const canvasToBlob = (canvas, type, quality) => new Promise((resolve) => canvas.toBlob(resolve, type, quality));

const blobToDataUrl = (blob) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('invalid_image'));
    reader.readAsDataURL(blob);
});

/**
 * Reduz para no máximo 2000 px e comprime em WebP (ou JPEG, se o navegador não
 * gerar WebP). Devolve um data URL. Erros: 'invalid_image' ou 'image_too_large'.
 */
export const compressImage = async (file) => {
    if (!file || !ACCEPTED_IMAGE_TYPES.includes(file.type)) throw new Error('invalid_image');
    if (file.size > MAX_SOURCE_BYTES) throw new Error('image_too_large');

    const image = await loadImage(file);
    const scale = Math.min(1, MAX_DIMENSION / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(image.naturalWidth * scale);
    canvas.height = Math.round(image.naturalHeight * scale);

    const context = canvas.getContext('2d');
    // PNG com transparência ficaria com fundo preto em JPEG.
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);

    for (const quality of [0.88, 0.78, 0.65, 0.5]) {
        let blob = await canvasToBlob(canvas, 'image/webp', quality);
        if (!blob || blob.type !== 'image/webp') {
            blob = await canvasToBlob(canvas, 'image/jpeg', quality);
        }
        if (blob && blob.size <= MAX_UPLOAD_BYTES) {
            return blobToDataUrl(blob);
        }
    }

    throw new Error('image_too_large');
};
