# AI Health Report Analysis System 🏥

An intelligent, AI-powered healthcare web application that analyzes uploaded medical health reports (PDFs and Images), extracts clinical parameters, identifies risk indicators using Machine Learning & reference standards, translates medical jargon into plain English, and provides an interactive AI Healthcare Chat Assistant.

---

## 🌟 Key Features

1. **Modern Responsive Healthcare UI**
   - Professional medical dashboard with metrics, risk distribution charts, and upload dropzones.
   - Built-in **1-Click Quick Sample Testing** (CBC, Lipid Profile, Diabetic Panel, Renal Function) so users can test immediately without uploading files.
   - Clinical theme with responsive tabs: **Dashboard**, **Upload Report**, **Report Analysis**, **AI Health Chat**, and **Report History**.

2. **Medical Report Upload & Text Extraction**
   - Multi-format support: **PDF documents** and **Images (PNG, JPG, JPEG, BMP, TIFF)**.
   - Extraction engine using `pdfplumber`, `pypdf`, and `pytesseract` OCR text processing.

3. **Medical Parameter Extraction (NLP & Regex)**
   - Automatically extracts key medical parameters:
     - **Hemoglobin (Hb)**
     - **WBC (White Blood Cell Count)**
     - **RBC (Red Blood Cell Count)**
     - **Platelet Count**
     - **Fasting Blood Glucose & HbA1c**
     - **Cholesterol (Total, HDL, LDL, Triglycerides)**
     - **Serum Creatinine & Blood Urea Nitrogen (BUN)**
     - **Blood Pressure (Systolic & Diastolic)**
     - **Liver Enzymes (SGOT/AST, SGPT/ALT)**

4. **Health Risk Detection & Machine Learning Classification**
   - Evaluates parameters against standard clinical reference ranges.
   - Classifies parameter status into:
     - 🟢 **Normal**
     - 🟡 **Attention Required**
     - 🔴 **High Risk**
   - **Scikit-Learn ML Risk Classifier** (RandomForest Model) computes an overall **Health Score (0 - 100)** and overall report risk status.

5. **AI Health Explanations & Plain Language Translation**
   - Converts complex medical terms into simple, easy-to-understand explanations:
     - **What each parameter means**
     - **Why it matters for your body**
     - **Potential health implications**
     - **Actionable preventive dietary & lifestyle tips**

6. **Context-Aware AI Chat Assistant**
   - Interactive chatbot linked directly to the current analyzed report.
   - Answers questions like:
     - *"Is my glucose level high?"*
     - *"What foods should I eat to lower my LDL cholesterol?"*
     - *"Explain my creatinine result in simple terms."*

7. **Report History & SQLite Database**
   - Persistent local database (`SQLite`) storing all uploaded reports, extracted values, health scores, and chat logs.
   - Filterable history table with full report re-viewer and deletion actions.

8. **Data Privacy & Disclaimer**
   - All processing occurs locally on your machine for maximum privacy.
   - Mandatory disclaimer: *"This AI analysis is for informational purposes only and does not provide a medical diagnosis."*

---

## 🛠️ Technology Stack

- **Backend API**: Python, FastAPI, Uvicorn, Pydantic
- **AI / ML / NLP**: Scikit-Learn, Pandas, NumPy, Regex NLP Parser
- **OCR & Document Parsing**: `pdfplumber`, `pypdf`, Pillow, `pytesseract`
- **Database**: SQLite3
- **Frontend**: HTML5, CSS3 (Vanilla CSS, Glassmorphism design), JavaScript (ES6+ SPA), Chart.js, FontAwesome

---

## 📁 Project Structure

```text
health care/
├── app.py                     # Main FastAPI Server & REST Endpoints
├── requirements.txt           # Python dependencies
├── README.md                  # Project Documentation
├── backend/
│   ├── config.py              # Reference ranges, clinical thresholds & settings
│   ├── database.py            # SQLite schema & database operations
│   ├── ocr_engine.py          # PDF & Image text extraction pipeline
│   ├── parameter_extractor.py # Medical NLP regex parameter parser
│   ├── ml_risk_classifier.py  # Scikit-learn ML model & risk evaluator
│   ├── ai_explainer.py        # Plain-language medical term translator
│   └── chatbot_engine.py      # Context-aware AI healthcare chatbot
├── models/
│   └── risk_classifier.pkl    # Serialized ML model & scaler
├── static/
│   ├── css/
│   │   └── styles.css         # Modern medical theme stylesheet
│   └── js/
│       ├── app.js             # SPA client application controller
│       ├── charts.js          # Chart.js visualization module
│       └── chatbot.js         # Interactive AI Chat widget logic
├── templates/
│   └── index.html             # Dashboard single-page application UI
└── uploads/                   # Uploaded report storage directory
```

---

## 🚀 Quick Setup & Run Instructions

### Prerequisites
- Python 3.9+ (Python 3.10 / 3.11 / 3.14 supported)
- Pip package manager

### Step 1: Install Dependencies
Open your command prompt or terminal in the project directory and run:

```bash
pip install -r requirements.txt
```

*(Optional for OCR on scanned image files: Install Tesseract-OCR binary if image-based OCR is needed).*

### Step 2: Run the Web Server
Launch the application using Python:

```bash
python app.py
```

or via Uvicorn:

```bash
uvicorn app:app --reload --port 8000
```

### Step 3: Open in Browser
Navigate to:
```text
http://127.0.0.1:8000
```

---

## 🧪 Quick Test Drive (No Upload Needed)

1. Click on any of the **Quick Test Drive** sample chips on the Dashboard:
   - **CBC Blood Test** (Hemoglobin & WBC analysis)
   - **Lipid Profile** (Cholesterol & Triglycerides analysis)
   - **Diabetic Panel** (Fasting Glucose & HbA1c analysis)
   - **Renal Function** (Creatinine & BUN analysis)
2. View the extracted parameters, risk status badges, health score gauge, and AI explanations instantly!
3. Switch to the **AI Health Chat** tab to ask questions about your results!

---

## 🔒 Disclaimer & Medical Safety

> [!IMPORTANT]
> **This system is intended strictly for educational, informational, and awareness purposes.**
> It does **NOT** provide medical diagnosis, clinical treatment advice, or replace a licensed physician. Always present your official lab results to a healthcare professional.
