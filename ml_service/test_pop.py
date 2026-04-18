import joblib
import pandas as pd
import numpy as np

pop_model = joblib.load(r'D:\Minor_Project\popularity\popularity_model.pkl')
pop_encoders = joblib.load(r'D:\Minor_Project\popularity\popularity_encoders.pkl')
pop_columns = joblib.load(r'D:\Minor_Project\popularity\popularity_feature_columns.pkl')

def get_pred(data):
    df = pd.DataFrame([data])
    for col in pop_encoders:
        if col in df:
            df[col] = df[col].map(pop_encoders[col]).fillna(-1) if isinstance(pop_encoders[col], dict) else pop_encoders[col].transform(df[col])
    df = df.reindex(columns=pop_columns, fill_value=0)
    return pop_model.predict(df)[0]

tests = [
    {'budget': 10000, 'runtime': 90, 'adult': 0, 'original_language': 'en', 'spoken_language': 'en', 'genres': 'Horror', 'production_companies': 'Unknown', 'production_countries': 'US', 'revenue': 50000},
    {'budget': 200000000, 'runtime': 160, 'adult': 0, 'original_language': 'en', 'spoken_language': 'en', 'genres': 'Action, Science Fiction', 'production_companies': 'Marvel Studios', 'production_countries': 'US', 'revenue': 1500000000}
]

print("TEST 1:", get_pred(tests[0]))
print("TEST 2:", get_pred(tests[1]))
