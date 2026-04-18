from flask import Flask, request, jsonify
import pickle
import joblib
import pandas as pd
import numpy as np

app = Flask(__name__)

# Load model and preprocessors
model = pickle.load(open(r"D:\Minor_Project\revenue\revenue_model.pkl", "rb"))
encoders = pickle.load(open(r"D:\Minor_Project\revenue\revenue_encoders.pkl", "rb"))
columns = pickle.load(open(r"D:\Minor_Project\revenue\revenue_feature_columns.pkl", "rb"))

@app.route('/predict-revenue', methods=['POST'])
def predict():
    try:
        data = request.json

        # Convert input to DataFrame
        df = pd.DataFrame([data])

        # Encode categorical features
        for col in encoders:
            if col in df:
                if isinstance(encoders[col], dict):
                    df[col] = df[col].map(encoders[col]).fillna(-1)
                else:
                    df[col] = encoders[col].transform(df[col])

        # Align columns
        df = df.reindex(columns=columns, fill_value=0)

        # Predict (log value)
        prediction = model.predict(df)[0]

        # Convert log → actual USD revenue
        actual_revenue = np.exp(prediction)

        # Convert USD → INR → Crores
        crores = (actual_revenue * 83) / 10000000

        return jsonify({
            "predicted_revenue_crores": round(float(crores), 2)
        })

    except Exception as e:
        return jsonify({"error": str(e)})



# Load popularity model
pop_model = joblib.load(r"D:\Minor_Project\popularity\popularity_model.pkl")
pop_encoders = joblib.load(r"D:\Minor_Project\popularity\popularity_encoders.pkl")
pop_columns = joblib.load(r"D:\Minor_Project\popularity\popularity_feature_columns.pkl")

@app.route('/predict-popularity', methods=['POST'])
def predict_popularity():
    try:
        df = pd.DataFrame([request.json])

        for col in pop_encoders:
            if col in df:
                if isinstance(pop_encoders[col], dict):
                    df[col] = df[col].map(pop_encoders[col]).fillna(-1)
                else:
                    df[col] = pop_encoders[col].transform(df[col])

        df = df.reindex(columns=pop_columns, fill_value=0)

        prediction = pop_model.predict(df)[0]

        # ✅ The model predicts log(popularity + 1). Based on your model's distribution,
        # predictions usually range around 1.0 to 2.0. We will map a score of 2.0 to 100!
        MAX_LOG_POP = 2.0 # Adjusted ceiling so good inputs easily hit 'Blockbuster'
        
        normalized = (prediction / MAX_LOG_POP) * 100

        # Clamp safely between 1 and 100
        normalized = max(1, min(100, normalized))

        return jsonify({
            "predicted_popularity": round(float(normalized), 2)
        })

    except Exception as e:
        return jsonify({"error": str(e)})


        
if __name__ == '__main__':
    app.run(port=5000, debug=True)