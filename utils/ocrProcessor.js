window.OCRProcessor = {
    async extractText(file) {
        try {
            const { createWorker } = Tesseract;
            const worker = await createWorker();
            await worker.loadLanguage('eng');
            await worker.initialize('eng');
            
            // Convert file to image URL
            const imageUrl = URL.createObjectURL(file);
            
            // Process the image
            const { data: { text } } = await worker.recognize(imageUrl);
            
            // Clean up
            URL.revokeObjectURL(imageUrl);
            await worker.terminate();
            
            if (!text.trim()) {
                throw new Error('No text detected in image');
            }
            
            return text.trim();
        } catch (error) {
            console.error('OCR processing error:', error);
            throw new Error('Failed to extract text from image. Please ensure the image contains readable text.');
        }
    }
};