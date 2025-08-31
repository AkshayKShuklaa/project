class DocumentSummaryAssistant {
    constructor() {
        this.currentFile = null;
        this.extractedText = '';
        this.currentSummary = '';
        this.initializeEventListeners();
    }

    initializeEventListeners() {
        const uploadArea = document.getElementById('uploadArea');
        const fileInput = document.getElementById('fileInput');
        const summaryLength = document.getElementById('summaryLength');
        const regenerateBtn = document.getElementById('regenerateBtn');
        const copyBtn = document.getElementById('copyBtn');
        const newDocumentBtn = document.getElementById('newDocumentBtn');
        const downloadBtn = document.getElementById('downloadBtn');

        // Upload area interactions
        uploadArea.addEventListener('click', () => fileInput.click());
        uploadArea.addEventListener('dragover', this.handleDragOver.bind(this));
        uploadArea.addEventListener('dragleave', this.handleDragLeave.bind(this));
        uploadArea.addEventListener('drop', this.handleDrop.bind(this));
        fileInput.addEventListener('change', this.handleFileSelect.bind(this));

        // Control interactions
        summaryLength.addEventListener('change', this.handleSummaryLengthChange.bind(this));
        regenerateBtn.addEventListener('click', this.regenerateSummary.bind(this));
        copyBtn.addEventListener('click', this.copySummary.bind(this));
        newDocumentBtn.addEventListener('click', this.resetApplication.bind(this));
        downloadBtn.addEventListener('click', this.downloadSummary.bind(this));
    }

    handleDragOver(e) {
        e.preventDefault();
        e.stopPropagation();
        document.getElementById('uploadArea').classList.add('dragover');
    }

    handleDragLeave(e) {
        e.preventDefault();
        e.stopPropagation();
        document.getElementById('uploadArea').classList.remove('dragover');
    }

    handleDrop(e) {
        e.preventDefault();
        e.stopPropagation();
        document.getElementById('uploadArea').classList.remove('dragover');
        
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            this.processFile(files[0]);
        }
    }

    handleFileSelect(e) {
        const file = e.target.files[0];
        if (file) {
            this.processFile(file);
        }
    }

    async processFile(file) {
        // Validate file type
        const validTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
        if (!validTypes.includes(file.type)) {
            this.showError('Please upload a PDF or image file (JPG, PNG)');
            return;
        }

        // Validate file size (max 10MB)
        if (file.size > 10 * 1024 * 1024) {
            this.showError('File size must be less than 10MB');
            return;
        }

        this.currentFile = file;
        this.showProcessingState();
        
        try {
            // Update file info
            this.updateFileInfo(file);
            
            // Extract text based on file type
            this.updateProgress(20, 'Extracting text from document...');
            
            if (file.type === 'application/pdf') {
                this.extractedText = await window.PDFParser.extractText(file);
            } else {
                this.extractedText = await window.OCRProcessor.extractText(file);
            }

            this.updateProgress(60, 'Generating summary...');
            
            // Generate summary
            const summaryLength = document.getElementById('summaryLength').value;
            const summaryData = await window.SummaryGenerator.generateSummary(this.extractedText, summaryLength);
            
            this.updateProgress(100, 'Complete!');
            
            // Show results
            setTimeout(() => {
                this.showResults(summaryData);
            }, 500);
            
        } catch (error) {
            console.error('Processing error:', error);
            this.showError('Failed to process document. Please try again.');
            this.resetApplication();
        }
    }

    updateFileInfo(file) {
        document.getElementById('fileName').textContent = file.name;
        document.getElementById('fileSize').textContent = this.formatFileSize(file.size);
        document.getElementById('fileType').textContent = file.type.includes('pdf') ? 'PDF Document' : 'Image File';
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    showProcessingState() {
        document.getElementById('uploadSection').style.display = 'none';
        document.getElementById('processingSection').style.display = 'block';
        document.getElementById('resultsSection').style.display = 'none';
    }

    updateProgress(percentage, status) {
        document.getElementById('progressFill').style.width = percentage + '%';
        document.getElementById('progressText').textContent = percentage + '%';
        document.getElementById('processingStatus').textContent = status;
    }

    async showResults(summaryData) {
        document.getElementById('processingSection').style.display = 'none';
        document.getElementById('resultsSection').style.display = 'block';
        
        // Update word count
        const wordCount = this.extractedText.split(/\s+/).filter(word => word.length > 0).length;
        document.getElementById('wordCount').textContent = wordCount.toLocaleString();
        
        // Display summary
        this.currentSummary = summaryData.summary;
        document.getElementById('summaryContent').innerHTML = `<div class="summary-text">${summaryData.summary}</div>`;
        
        // Display key points
        const keyPointsList = document.getElementById('keyPointsList');
        keyPointsList.innerHTML = '';
        
        summaryData.keyPoints.forEach(point => {
            const pointElement = document.createElement('div');
            pointElement.className = 'key-point';
            pointElement.innerHTML = `
                <div class="key-point-icon">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="20,6 9,17 4,12"/>
                    </svg>
                </div>
                <div class="key-point-text">${point}</div>
            `;
            keyPointsList.appendChild(pointElement);
        });
    }

    async handleSummaryLengthChange() {
        if (!this.extractedText) return;
        
        const summaryContent = document.getElementById('summaryContent');
        summaryContent.innerHTML = `
            <div class="summary-loading">
                <div class="typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                </div>
                <p>Regenerating summary...</p>
            </div>
        `;
        
        try {
            const summaryLength = document.getElementById('summaryLength').value;
            const summaryData = await window.SummaryGenerator.generateSummary(this.extractedText, summaryLength);
            
            setTimeout(() => {
                this.currentSummary = summaryData.summary;
                summaryContent.innerHTML = `<div class="summary-text">${summaryData.summary}</div>`;
                
                // Update key points
                const keyPointsList = document.getElementById('keyPointsList');
                keyPointsList.innerHTML = '';
                
                summaryData.keyPoints.forEach(point => {
                    const pointElement = document.createElement('div');
                    pointElement.className = 'key-point';
                    pointElement.innerHTML = `
                        <div class="key-point-icon">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <polyline points="20,6 9,17 4,12"/>
                            </svg>
                        </div>
                        <div class="key-point-text">${point}</div>
                    `;
                    keyPointsList.appendChild(pointElement);
                });
            }, 1000);
            
        } catch (error) {
            this.showError('Failed to regenerate summary. Please try again.');
            summaryContent.innerHTML = `<div class="summary-text">${this.currentSummary}</div>`;
        }
    }

    async regenerateSummary() {
        await this.handleSummaryLengthChange();
    }

    async copySummary() {
        try {
            await navigator.clipboard.writeText(this.currentSummary);
            this.showSuccess('Summary copied to clipboard!');
        } catch (error) {
            this.showError('Failed to copy summary to clipboard');
        }
    }

    downloadSummary() {
        const fileName = this.currentFile ? this.currentFile.name : 'document';
        const content = `Document Summary - ${fileName}\n\n${this.currentSummary}`;
        
        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${fileName.split('.')[0]}_summary.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.showSuccess('Summary downloaded successfully!');
    }

    resetApplication() {
        this.currentFile = null;
        this.extractedText = '';
        this.currentSummary = '';
        
        document.getElementById('uploadSection').style.display = 'block';
        document.getElementById('processingSection').style.display = 'none';
        document.getElementById('resultsSection').style.display = 'none';
        document.getElementById('fileInput').value = '';
    }

    showError(message) {
        const errorToast = document.getElementById('errorToast');
        const errorMessage = document.getElementById('errorMessage');
        
        errorMessage.textContent = message;
        errorToast.classList.add('show');
        
        setTimeout(() => {
            errorToast.classList.remove('show');
        }, 4000);
    }

    showSuccess(message) {
        const successToast = document.getElementById('successToast');
        const successMessage = document.getElementById('successMessage');
        
        successMessage.textContent = message;
        successToast.classList.add('show');
        
        setTimeout(() => {
            successToast.classList.remove('show');
        }, 3000);
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    new DocumentSummaryAssistant();
});