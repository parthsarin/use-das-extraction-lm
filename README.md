# DAS Extraction API Web Interface

A modern web interface for extracting Data Availability Statements (DAS) from scientific manuscripts using the DataSeer DAS Extraction API. This tool uses a fine-tuned language model to automatically identify and extract data availability and code availability statements from research articles.

## Features

- **📝 Simple Interface**: Clean, minimal form requiring only a PDF article and API key
- **🤖 AI-Powered Extraction**: Uses a fine-tuned Llama 3.1 8B model with LoRA adapter
- **💾 Persistent Storage**: API key automatically saved to browser localStorage
- **🔒 Privacy-Focused**: Hide API key functionality for screen sharing
- **⏱️ Request Timer**: Shows request duration
- **📊 Clear Results Display**: Extracted DAS prominently displayed with collapsible prompt view
- **🎨 Modern UI**: Built with Tailwind CSS for a professional appearance
- **📱 Responsive Design**: Works seamlessly on desktop and mobile devices

## Quick Start

1. Clone or download this repository
2. Open `index.html` in any modern web browser
3. Upload a PDF article
4. Enter your API key
5. Click "Send Request"
6. View the extracted data availability statement

No build process or server setup required!

## Usage

### Form Fields

| Field              | Type        | Required | Description                                         |
| ------------------ | ----------- | -------- | --------------------------------------------------- |
| **Article File**   | File Upload | ✅       | PDF file containing the manuscript to process       |
| **API Key**        | Text Input  | ✅       | Your DataSeer API key (can be hidden for privacy)   |

### Response Display

The interface shows three sections after processing:

1. **Extracted Data Availability Statement** (Primary)
   - Large, readable display of the extracted DAS/CAS text
   - Shows "No data availability statement found" if none detected

2. **Full Prompt** (Collapsible)
   - Click to expand and view the complete prompt sent to the model
   - Includes the full markdown content of the manuscript

3. **Raw JSON Response** (Toggle)
   - Click "Show Raw JSON Response" to see the complete API response
   - Useful for debugging or integration purposes

### API Key Privacy

- **Hide Key**: Click "Hide Key" to hide the API key field (useful for screen sharing)
- **Auto-Save**: The API key is automatically saved to localStorage
- **Show Key**: Click "Show" to reveal a hidden API key

### Data Persistence

The following values are automatically saved to browser localStorage:
- API key value
- API key hidden/shown state

These are restored when you reload the page.

## API Endpoint

The interface connects to:

```
https://dataseer--das-extraction-extract-das.modal.run
```

**Method**: `POST`
**Content-Type**: `multipart/form-data`
**Authentication**: `X-API-Key` header

### Request Parameters

- `article`: PDF file (required)

### Response Format

```json
{
  "prompt": "Full prompt sent to the model including article content...",
  "extracted_das": "The extracted data availability statement text..."
}
```

## How It Works

1. **Article Upload**: Your PDF article is uploaded to the API
2. **Conversion**: The article is converted to markdown using MarkItDown
3. **LLM Processing**: A fine-tuned Llama 3.1 8B model analyzes the article
4. **Extraction**: The model identifies and extracts the data availability statement
5. **Display**: Results are formatted and displayed in an easy-to-read format

## Technical Details

### Model Information

- **Base Model**: meta-llama/Llama-3.1-8B-Instruct
- **Fine-Tuning**: LoRA adapter (DataSeer/das-extraction-lm)
- **Infrastructure**: Deployed on Modal with H200 GPU
- **Processing**: Uses vLLM for efficient inference

### File Structure

```
/
├── index.html          # Main application page
├── script.js          # JavaScript functionality
└── README.md          # This documentation
```

## Dependencies

All dependencies are loaded via CDN:

- **Tailwind CSS**: For styling and responsive design
- **Prism.js**: For JSON syntax highlighting

## Browser Compatibility

Works in all modern browsers that support:

- ES6+ JavaScript features
- Fetch API
- FormData API
- LocalStorage API
- HTML5 `<details>` element

## Development

To run locally with a development server:

```bash
# Python 3
python3 -m http.server 8000

# Node.js
npx serve .

# Any other static file server
```

Then open `http://localhost:8000` in your browser.

## Use Cases

This tool is designed for:

- **Editorial offices**: Quickly extract DAS from submitted manuscripts
- **Researchers**: Verify data availability statements in articles
- **Publishers**: Automate DAS extraction during manuscript processing
- **Librarians**: Catalog data availability information from research papers

## Limitations

- Only processes PDF files
- Requires valid API key from DataSeer
- Extraction quality depends on manuscript formatting and clarity
- May not detect DAS if it's embedded in unusual locations or formats

## Troubleshooting

**"Please select a valid PDF file"**
- Ensure the file is actually a PDF (not a renamed file)
- Try re-saving the PDF from a PDF reader

**"HTTP error! status: 401"**
- Your API key is invalid or expired
- Contact DataSeer for a valid API key

**"HTTP error! status: 500"**
- Server error during processing
- Try again or contact support if the issue persists

**No DAS extracted**
- The manuscript may not contain a data availability statement
- The statement may be in an unusual format or location
- Check the "View Full Prompt" to see what was sent to the model

## Related Projects

- **use-graph-policy-model**: Web interface for DataSeer's Graph Policy Traversal API
- **das-extraction-lm**: The underlying model training and deployment code

## License

This interface is part of the DataSeer project.
