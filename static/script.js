const uploadBox = document.getElementById("uploadBox");
const imageInput = document.getElementById("imageInput");
const previewContainer = document.getElementById("previewContainer");
const previewImage = document.getElementById("previewImage");
const analyzeButton = document.getElementById("analyzeButton");
const resultBox = document.getElementById("resultBox");
const status = document.getElementById("status");

let selectedFile = null;


// Click upload area
uploadBox.addEventListener("click", () => {
    imageInput.click();
});


// When image is selected
imageInput.addEventListener("change", () => {

    const file = imageInput.files[0];

    if (!file) {
        return;
    }

    selectedFile = file;

    // Show image preview
    const imageURL = URL.createObjectURL(file);

    previewImage.src = imageURL;
    previewContainer.style.display = "block";

    status.textContent = "Ready";

    resultBox.innerHTML = `
        <div class="result-placeholder">
            <div class="result-icon">✦</div>
            <h4>Image Ready</h4>
            <p>
                Click <b>Analyze Spiral</b> to run the trained SVM model.
            </p>
        </div>
    `;
});


// Analyze button
analyzeButton.addEventListener("click", async () => {

    if (!selectedFile) {

        alert("Please upload a spiral image first.");

        return;
    }

    status.textContent = "Analyzing...";

    analyzeButton.disabled = true;
    analyzeButton.textContent = "Analyzing...";


    // Create form data
    const formData = new FormData();

    formData.append("image", selectedFile);


    try {

        // Send image to Flask backend
        const response = await fetch("/predict", {
            method: "POST",
            body: formData
        });


        const data = await response.json();


        if (data.error) {

            throw new Error(data.error);

        }


        // Show result
        resultBox.innerHTML = `
            <div class="prediction-result">

                <div class="prediction-label">
                    Classification Result
                </div>

                <div class="prediction-value">
                    ${data.prediction}
                </div>

              

            </div>
        `;

        status.textContent = "Complete";


    } catch (error) {

        resultBox.innerHTML = `
            <div class="result-placeholder">

                <div class="result-icon">!</div>

                <h4>Analysis Error</h4>

                <p>
                    ${error.message}
                </p>

            </div>
        `;

        status.textContent = "Error";

    }


    analyzeButton.disabled = false;
    analyzeButton.innerHTML = `Analyze Spiral <span>→</span>`;

});