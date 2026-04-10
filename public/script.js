document.addEventListener('DOMContentLoaded', () => {
    const processForm = document.getElementById('process-form');
    const statusContainer = document.getElementById('status-container');
    const resultContainer = document.getElementById('result-container');
    const submitBtn = document.getElementById('submit-btn');
    const loaderRing = submitBtn.querySelector('.loader-ring');
    const currentStatus = document.getElementById('current-status');
    const resultVideo = document.getElementById('result-video');
    const downloadLink = document.getElementById('download-link');
    const resetBtn = document.getElementById('reset-btn');

    let selectedVideoFile = null;
    let selectedImageFiles = [];

    // Drag and Drop Handlers
    const setupDropZone = (zoneId, inputId, onFileSelect) => {
        const zone = document.getElementById(zoneId);
        const input = document.getElementById(inputId);

        zone.addEventListener('click', () => input.click());

        zone.addEventListener('dragover', (e) => {
            e.preventDefault();
            zone.classList.add('dragover');
        });

        ['dragleave', 'dragend'].forEach(type => {
            zone.addEventListener(type, () => zone.classList.remove('dragover'));
        });

        zone.addEventListener('drop', (e) => {
            e.preventDefault();
            zone.classList.remove('dragover');
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                onFileSelect(files);
            }
        });

        input.addEventListener('change', () => {
            if (input.files.length > 0) {
                onFileSelect(input.files);
            }
        });
    };

    // Video selector
    setupDropZone('video-drop-zone', 'video-file', (files) => {
        selectedVideoFile = files[0];
        const preview = document.getElementById('video-preview');
        const content = document.querySelector('#video-drop-zone .drop-zone-content');
        
        preview.querySelector('.file-name').innerText = selectedVideoFile.name;
        preview.classList.remove('hidden');
        content.classList.add('hidden');
    });

    document.querySelector('#video-preview .remove-file').addEventListener('click', (e) => {
        e.stopPropagation();
        selectedVideoFile = null;
        document.getElementById('video-preview').classList.add('hidden');
        document.querySelector('#video-drop-zone .drop-zone-content').classList.remove('hidden');
        document.getElementById('video-file').value = '';
    });

    // Images selector
    setupDropZone('images-drop-zone', 'images-files', (files) => {
        const newFiles = Array.from(files);
        selectedImageFiles = [...selectedImageFiles, ...newFiles].slice(0, 20);
        updateImagesPreview();
    });

    const updateImagesPreview = () => {
        const container = document.getElementById('images-preview-container');
        const content = document.querySelector('#images-drop-zone .drop-zone-content');
        
        container.innerHTML = '';
        
        if (selectedImageFiles.length > 0) {
            content.classList.add('hidden');
            selectedImageFiles.forEach((file, index) => {
                const item = document.createElement('div');
                item.className = 'preview-item';
                const img = document.createElement('img');
                img.src = URL.createObjectURL(file);
                item.appendChild(img);
                
                const removeBtn = document.createElement('button');
                removeBtn.innerHTML = '&times;';
                removeBtn.className = 'remove-file';
                removeBtn.style.position = 'absolute';
                removeBtn.style.top = '0';
                removeBtn.style.right = '0';
                removeBtn.style.background = 'rgba(0,0,0,0.5)';
                removeBtn.onclick = (e) => {
                    e.stopPropagation();
                    selectedImageFiles.splice(index, 1);
                    updateImagesPreview();
                };
                item.appendChild(removeBtn);
                container.appendChild(item);
            });
        } else {
            content.classList.remove('hidden');
        }
    };

    processForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const formData = new FormData();
        
        if (selectedVideoFile) {
            formData.append('video', selectedVideoFile);
        } else {
            alert('Please provide a video file');
            return;
        }

        if (selectedImageFiles.length > 0) {
            selectedImageFiles.forEach(file => formData.append('images', file));
        } else {
            alert('Please provide at least one image');
            return;
        }

        formData.append('userId', 'user_' + Math.random().toString(36).substr(2, 5));

        // UI State
        processForm.classList.add('hidden');
        statusContainer.classList.remove('hidden');
        submitBtn.disabled = true;
        loaderRing.classList.remove('hidden');

        // Progress Simulation
        let step = 1;
        const steps = document.querySelectorAll('.step');
        
        const updateStep = (s) => {
            steps.forEach(el => el.classList.remove('active'));
            const current = document.querySelector(`.step[data-step="${s}"]`);
            if (current) {
                current.classList.add('active');
            }
        };

        updateStep(1);
        currentStatus.innerText = "Uploading files and initializing...";

        // Real API Call
        try {
            const stepInterval = setInterval(() => {
                const messages = [
                    "Analyzing video and preparing frames...",
                    "Creating slideshow from images...",
                    "Composing final video transition...",
                    "Finishing up and uploading..."
                ];
                const msgIdx = Math.min(step, messages.length - 1);
                currentStatus.innerText = messages[msgIdx];
                step++;
            }, 5000);

            const response = await fetch('/process', {
                method: 'POST',
                body: formData
            });

            clearInterval(stepInterval);

            const result = await response.json();

            if (result.success) {
                steps.forEach(el => el.classList.add('complete', 'active'));
                currentStatus.innerText = "Processing Complete!";
                
                setTimeout(() => {
                    statusContainer.classList.add('hidden');
                    resultContainer.classList.remove('hidden');
                    resultVideo.src = result.fileUrl;
                    downloadLink.href = result.fileUrl;
                }, 1000);
            } else {
                throw new Error(result.error || 'Processing failed');
            }
        } catch (error) {
            alert('Error: ' + error.message);
            processForm.classList.remove('hidden');
            statusContainer.classList.add('hidden');
            submitBtn.disabled = false;
            loaderRing.classList.add('hidden');
        }
    });

    resetBtn.addEventListener('click', () => {
        resultContainer.classList.add('hidden');
        processForm.classList.remove('hidden');
        processForm.reset();
        submitBtn.disabled = false;
        loaderRing.classList.add('hidden');
        
        // Reset selections
        selectedVideoFile = null;
        selectedImageFiles = [];
        updateImagesPreview();
        document.getElementById('video-preview').classList.add('hidden');
        document.querySelector('#video-drop-zone .drop-zone-content').classList.remove('hidden');
        
        document.querySelectorAll('.step').forEach(el => {
            el.classList.remove('active', 'complete');
        });
    });
});
