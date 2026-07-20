import unittest
import os
import sys
from pathlib import Path

# Add project root to sys.path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from backend.config import REFERENCE_RANGES
from backend.parameter_extractor import extract_parameters
from backend.ml_risk_classifier import evaluate_parameter_risk, analyze_report_risk, train_or_load_model
from backend.ai_explainer import generate_ai_insights
from backend.chatbot_engine import answer_health_question
from backend.database import init_db, save_report, get_report_by_id

class TestAIHealthSystem(unittest.TestCase):

    def setUp(self):
        init_db()
        train_or_load_model()

    def test_parameter_extraction(self):
        sample_text = """
        PATIENT MEDICAL REPORT
        Hemoglobin: 11.2 g/dL
        WBC Count: 12500 cells/mcL
        Fasting Blood Glucose: 135 mg/dL
        Serum Creatinine: 0.9 mg/dL
        Total Cholesterol: 245 mg/dL
        """
        extracted = extract_parameters(sample_text)
        
        self.assertIn("Hemoglobin", extracted)
        self.assertEqual(extracted["Hemoglobin"]["value"], 11.2)
        
        self.assertIn("WBC", extracted)
        self.assertEqual(extracted["WBC"]["value"], 12500.0)
        
        self.assertIn("Glucose_Fasting", extracted)
        self.assertEqual(extracted["Glucose_Fasting"]["value"], 135.0)

        self.assertIn("Cholesterol_Total", extracted)
        self.assertEqual(extracted["Cholesterol_Total"]["value"], 245.0)

    def test_risk_evaluation(self):
        # Normal Hemoglobin
        status, reason = evaluate_parameter_risk("Hemoglobin", 14.5)
        self.assertEqual(status, "Normal")

        # High Fasting Glucose (Attention or High Risk)
        status_glu, _ = evaluate_parameter_risk("Glucose_Fasting", 140.0)
        self.assertEqual(status_glu, "High Risk")

        # Elevated Cholesterol
        status_chol, _ = evaluate_parameter_risk("Cholesterol_Total", 215.0)
        self.assertEqual(status_chol, "Attention Required")

    def test_overall_risk_analysis(self):
        sample_params = {
            "Hemoglobin": {"value": 14.0, "unit": "g/dL", "name": "Hemoglobin", "category": "CBC", "normal_range": "12.0 - 17.5"},
            "Glucose_Fasting": {"value": 150.0, "unit": "mg/dL", "name": "Glucose", "category": "Diabetic", "normal_range": "70 - 99"}
        }
        analysis = analyze_report_risk(sample_params)
        self.assertEqual(analysis["overall_risk"], "High Risk")
        self.assertLess(analysis["health_score"], 100)

    def test_ai_explainer(self):
        sample_params = {
            "Glucose_Fasting": {"value": 150.0, "unit": "mg/dL", "name": "Glucose", "category": "Diabetic", "normal_range": "70 - 99"}
        }
        analysis = analyze_report_risk(sample_params)
        ai_output = generate_ai_insights(analysis)
        self.assertIn("disclaimer", ai_output)
        self.assertGreater(len(ai_output["insights"]), 0)

    def test_chatbot_engine(self):
        report_data = {
            "overall_risk": "Attention Required",
            "health_score": 88,
            "extracted_params": {
                "Glucose_Fasting": {"value": 115.0, "unit": "mg/dL", "normal_range": "70 - 99"}
            }
        }
        response = answer_health_question("What is my blood sugar level?", report_data)
        self.assertIn("115.0 mg/dL", response)
        self.assertIn("Fasting Blood Glucose", response)

if __name__ == "__main__":
    unittest.main()
