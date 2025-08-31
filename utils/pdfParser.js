window.PDFParser = {
    async extractText(file) {
        try {
            const arrayBuffer = await file.arrayBuffer();
            const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
            let fullText = '';
            
            for (let i = 1; i <= pdf.numPages; i++) {
                const page = await pdf.getPage(i);
                const textContent = await page.getTextContent();
                const pageText = textContent.items.map(item => item.str).join(' ');
                fullText += pageText + '\n\n';
            }
            
            if (!fullText.trim()) {
                throw new Error('No text content found in PDF');
            }
            
            return fullText.trim();
        } catch (error) {
            console.error('PDF parsing error:', error);
            throw new Error('Failed to extract text from PDF. The file might be corrupted or contain only images.');
        }
    }
};