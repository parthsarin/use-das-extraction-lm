class DASExtractionAPI {
  constructor() {
    this.form = document.getElementById("apiForm");
    this.submitBtn = document.getElementById("submitBtn");
    this.submitText = document.getElementById("submitText");
    this.loadingSpinner = document.getElementById("loadingSpinner");
    this.clearBtn = document.getElementById("clearBtn");
    this.responseSection = document.getElementById("responseSection");
    this.errorContainer = document.getElementById("errorContainer");
    this.errorMessage = document.getElementById("errorMessage");
    this.timerDisplay = document.getElementById("timerDisplay");
    this.timerText = document.getElementById("timerText");
    this.hideApiKeyBtn = document.getElementById("hideApiKeyBtn");
    this.showApiKeyBtn = document.getElementById("showApiKeyBtn");
    this.hiddenApiKeyMessage = document.getElementById("hiddenApiKeyMessage");
    this.apiKeyInput = document.getElementById("apiKey");

    // Response display elements
    this.dasContent = document.getElementById("dasContent");
    this.noDAS = document.getElementById("noDAS");
    this.promptContent = document.getElementById("promptContent");
    this.toggleRawJsonBtn = document.getElementById("toggleRawJsonBtn");
    this.rawJsonContainer = document.getElementById("rawJsonContainer");
    this.rawJsonContent = document.getElementById("rawJsonContent");

    this.startTime = null;
    this.rawResponseData = null;

    this.init();
  }

  init() {
    this.loadFromLocalStorage();
    this.bindEvents();
    this.setupAutoSave();
  }

  bindEvents() {
    this.form.addEventListener("submit", (e) => this.handleSubmit(e));
    this.clearBtn.addEventListener("click", () => this.clearResponse());
    this.hideApiKeyBtn.addEventListener("click", () => this.hideApiKey());
    this.showApiKeyBtn.addEventListener("click", () => this.showApiKey());
    this.apiKeyInput.addEventListener("input", () =>
      this.updateHideButtonVisibility(),
    );
    this.toggleRawJsonBtn.addEventListener("click", () =>
      this.toggleRawJson(),
    );

    // Make details element arrow rotate on toggle
    const detailsElements = document.querySelectorAll("details");
    detailsElements.forEach((details) => {
      details.addEventListener("toggle", (e) => {
        const summary = e.target.querySelector("summary span");
        if (summary) {
          summary.textContent = e.target.open ? "▼" : "▶";
        }
      });
    });
  }

  setupAutoSave() {
    const fieldsToSave = ["apiKey"];

    fieldsToSave.forEach((fieldId) => {
      const field = document.getElementById(fieldId);
      field.addEventListener("change", () => this.saveToLocalStorage());
      field.addEventListener("input", () => this.saveToLocalStorage());
    });
  }

  saveToLocalStorage() {
    const formData = {
      apiKey: document.getElementById("apiKey").value,
      apiKeyHidden: !this.hiddenApiKeyMessage.classList.contains("hidden"),
    };

    localStorage.setItem("dasExtractionFormData", JSON.stringify(formData));
  }

  loadFromLocalStorage() {
    try {
      const saved = localStorage.getItem("dasExtractionFormData");
      if (saved) {
        const formData = JSON.parse(saved);

        if (formData.apiKey) {
          document.getElementById("apiKey").value = formData.apiKey;
        }
        if (formData.apiKeyHidden) {
          this.hideApiKey();
        }
        this.updateHideButtonVisibility();
      }
    } catch (error) {
      console.error("Error loading from localStorage:", error);
    }
  }

  validateForm() {
    const articleFile = document.getElementById("articleFile").files[0];
    const apiKey = document.getElementById("apiKey").value.trim();

    if (!articleFile) {
      this.showError("Please select an article file (PDF).");
      return false;
    }

    if (!articleFile.type || articleFile.type !== "application/pdf") {
      this.showError("Please select a valid PDF file for the article.");
      return false;
    }

    if (!apiKey) {
      this.showError("Please enter your API key.");
      return false;
    }

    return true;
  }

  async handleSubmit(e) {
    e.preventDefault();

    if (!this.validateForm()) {
      return;
    }

    this.hideError();
    this.setLoading(true);
    this.clearResponse();
    this.startTimer();

    try {
      const formData = new FormData();

      const articleFile = document.getElementById("articleFile").files[0];
      formData.append("article", articleFile);

      const apiKey = document.getElementById("apiKey").value.trim();

      const response = await fetch(
        "https://dataseer--das-extraction-extract-das.modal.run",
        {
          method: "POST",
          headers: {
            "X-API-Key": apiKey,
          },
          body: formData,
        },
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      this.rawResponseData = result;

      this.displayResponse(result);
    } catch (error) {
      console.error("Request failed:", error);
      this.showError(`Request failed: ${error.message}`);
    } finally {
      this.setLoading(false);
      this.stopTimer();
    }
  }

  displayResponse(data) {
    this.responseSection.classList.remove("hidden");

    // Display extracted DAS
    const extractedDas = data.extracted_das || "";

    if (extractedDas.trim()) {
      this.dasContent.textContent = extractedDas;
      this.dasContent.classList.remove("hidden");
      this.noDAS.classList.add("hidden");
    } else {
      this.dasContent.classList.add("hidden");
      this.noDAS.classList.remove("hidden");
    }

    // Display prompt
    const prompt = data.prompt || "";
    this.promptContent.textContent = prompt;

    // Store raw JSON for later display
    this.updateRawJson();
  }

  updateRawJson() {
    if (this.rawResponseData) {
      const codeElement = this.rawJsonContent.querySelector("code");
      codeElement.textContent = JSON.stringify(
        this.rawResponseData,
        null,
        2,
      );

      if (window.Prism) {
        window.Prism.highlightElement(codeElement);
      }
    }
  }

  toggleRawJson() {
    const isHidden = this.rawJsonContainer.classList.contains("hidden");

    if (isHidden) {
      this.rawJsonContainer.classList.remove("hidden");
      this.toggleRawJsonBtn.innerHTML =
        '<span class="inline-block mr-1">▼</span> Hide Raw JSON Response';
    } else {
      this.rawJsonContainer.classList.add("hidden");
      this.toggleRawJsonBtn.innerHTML =
        '<span class="inline-block mr-1">▶</span> Show Raw JSON Response';
    }
  }

  clearResponse() {
    this.responseSection.classList.add("hidden");
    this.dasContent.textContent = "";
    this.dasContent.classList.add("hidden");
    this.noDAS.classList.remove("hidden");
    this.promptContent.textContent = "";
    this.rawJsonContainer.classList.add("hidden");
    this.toggleRawJsonBtn.innerHTML =
      '<span class="inline-block mr-1">▶</span> Show Raw JSON Response';
    this.rawResponseData = null;
    this.hideError();
    this.timerText.textContent = "0s";
  }

  setLoading(isLoading) {
    this.submitBtn.disabled = isLoading;

    if (isLoading) {
      this.submitText.textContent = "Processing...";
      this.loadingSpinner.classList.remove("hidden");
    } else {
      this.submitText.textContent = "Send Request";
      this.loadingSpinner.classList.add("hidden");
    }
  }

  showError(message) {
    this.errorMessage.textContent = message;
    this.errorContainer.classList.remove("hidden");
    this.errorContainer.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
    });
  }

  hideError() {
    this.errorContainer.classList.add("hidden");
  }

  startTimer() {
    this.startTime = Date.now();
    this.updateTimer();
  }

  stopTimer() {
    if (!this.startTime) return;

    const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
    const minutes = Math.floor(elapsed / 60);
    const seconds = elapsed % 60;

    if (minutes > 0) {
      this.timerText.textContent = `${minutes}m ${seconds}s`;
    } else {
      this.timerText.textContent = `${seconds}s`;
    }
  }

  updateTimer() {
    if (!this.startTime) return;

    const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
    const minutes = Math.floor(elapsed / 60);
    const seconds = elapsed % 60;

    if (minutes > 0) {
      this.timerText.textContent = `${minutes}m ${seconds}s`;
    } else {
      this.timerText.textContent = `${seconds}s`;
    }
  }

  hideApiKey() {
    this.apiKeyInput.classList.add("hidden");
    this.hideApiKeyBtn.classList.add("hidden");
    this.hiddenApiKeyMessage.classList.remove("hidden");
    this.saveToLocalStorage();
  }

  showApiKey() {
    this.apiKeyInput.classList.remove("hidden");
    this.hideApiKeyBtn.classList.remove("hidden");
    this.hiddenApiKeyMessage.classList.add("hidden");
    this.saveToLocalStorage();
  }

  updateHideButtonVisibility() {
    const hasApiKey = this.apiKeyInput.value.trim().length > 0;
    const isHidden = !this.hiddenApiKeyMessage.classList.contains("hidden");

    if (hasApiKey && !isHidden) {
      this.hideApiKeyBtn.classList.remove("hidden");
    } else {
      this.hideApiKeyBtn.classList.add("hidden");
    }
  }
}

document.addEventListener("DOMContentLoaded", () => {
  new DASExtractionAPI();
});
