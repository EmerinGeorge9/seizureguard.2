from flask import Flask, request, jsonify
from flask_cors import CORS
import json
import os
import requests
from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash

app = Flask(__name__, static_folder='..', static_url_path='')
CORS(app)  # Enable CORS for all routes

# --- TELEGRAM BOT CONFIG ---
TELEGRAM_TOKEN = "8447648717:AAF0zh9m9GHb2SUkTuwjUoCKRDnvnAM4hds"
# Add all Chat IDs here (e.g., Guardian, Ambulance Service)
TELEGRAM_CHAT_IDS = ["5427465019"] 

def send_telegram_alert(message):
    """Sends an alert message to all configured Telegram chats."""
    for chat_id in TELEGRAM_CHAT_IDS:
        if chat_id == "YOUR_CHAT_ID": continue
        url = f"https://api.telegram.org/bot{TELEGRAM_TOKEN}/sendMessage"
        payload = {"chat_id": chat_id, "text": message}
        try:
            requests.post(url, json=payload, timeout=5)
        except Exception as e:
            print(f"[!] Telegram Error for {chat_id}: {e}")

def send_telegram_location(lat, lon):
    """Sends location data to all configured Telegram chats."""
    for chat_id in TELEGRAM_CHAT_IDS:
        if chat_id == "YOUR_CHAT_ID": continue
        url = f"https://api.telegram.org/bot{TELEGRAM_TOKEN}/sendLocation"
        payload = {"chat_id": chat_id, "latitude": lat, "longitude": lon}
        try:
            requests.post(url, json=payload, timeout=5)
        except Exception as e:
            print(f"[!] Telegram Error for {chat_id}: {e}")

@app.route('/')
def index():
    return app.send_static_file('index.html')

DATA_FILE = 'seizures_log.json'
USERS_FILE = 'users.json'

def load_users():
    if os.path.exists(USERS_FILE):
        with open(USERS_FILE, 'r') as f:
            try:
                return json.load(f)
            except json.JSONDecodeError: return {}
    return {}

def save_users(users):
    with open(USERS_FILE, 'w') as f:
        json.dump(users, f, indent=4)

# --- MAIN PROJECT DATASET ---
# Reference seizure symptoms based on clinical patterns
SYMPTOM_DATASET = {
    "focal_aware": {
        "min_risk": 40,
        "emotions": ["fearful", "sad"],
        "duration_sec": 5,
        "lip_smacking": True
    },
    "absence": {
        "min_risk": 90,
        "behavior": "Unresponsive / Prolonged Staring (10s+)",
        "duration_sec": 10,
        "blink_count_low": 2
    },
    "tonic_clonic_precursor": {
        "min_risk": 75,
        "emotions": ["fearful"],
        "behavior": "Restless / Fidgeting",
        "blink_count_high": 15
    }
}

DOCTORS_DATA = [
    {"id": 1, "name": "Dr. Ramesh Nair", "hospital": "Jubilee Mission Medical College", "specialty": "Neurologist", "status": "online", "phone": "+91 487 2432200"},
    {"id": 2, "name": "Dr. Sneha Pillai", "hospital": "Amala Institute of Medical Sciences", "specialty": "Epileptologist", "status": "offline", "phone": "+91 487 2304000"},
    {"id": 3, "name": "Dr. Arjun Das", "hospital": "Government Medical College", "specialty": "Neurologist", "status": "online", "phone": "+91 487 2200310"},
    {"id": 4, "name": "Dr. Lakshmi Menon", "hospital": "Mother Hospital", "specialty": "Clinical Neurophysiologist", "status": "online", "phone": "+91 487 2434100"},
    {"id": 5, "name": "Dr. Vishnu Prasad", "hospital": "Elite Mission Hospital", "specialty": "Neurologist", "status": "offline", "phone": "+91 487 2436100"},
    {"id": 6, "name": "Dr. Kavitha S.", "hospital": "Daya General Hospital", "specialty": "Neurologist", "status": "online", "phone": "+91 487 2475100"}
]

def load_data():
    if os.path.exists(DATA_FILE):
        with open(DATA_FILE, 'r') as f:
            try:
                content = f.read()
                if not content: return []
                return json.loads(content)
            except json.JSONDecodeError: return []
    return []

def save_data(data):
    with open(DATA_FILE, 'w') as f:
        json.dump(data, f, indent=4)

def validate_against_dataset(entry):
    """
    Compares the live detection entry against the symptom dataset 
    to provide a 'Clinical Correlation' score.
    """
    max_correlation = 0
    matched_type = "Unknown"
    
    for s_type, criteria in SYMPTOM_DATASET.items():
        correlation = 0
        if entry.get('risk_score', 0) >= criteria.get('min_risk', 0): correlation += 40
        if entry.get('dominant_emotion', '').lower() in criteria.get('emotions', []): correlation += 30
        if entry.get('behavior') == criteria.get('behavior'): correlation += 30
        if entry.get('lip_smacking') == criteria.get('lip_smacking'): correlation += 20
        
        if correlation > max_correlation:
            max_correlation = correlation
            matched_type = s_type
            
    return matched_type, min(100, max_correlation)

@app.route('/api/log-seizure', methods=['POST'])
def log_seizure():
    try:
        data = request.json
        symptom_type, correlation = validate_against_dataset(data)
        
        risk_score = data.get('risk_score', 0)
        lat = data.get('lat')
        lon = data.get('lon')
        
        seizure_entry = {
            'id': len(load_data()) + 1,
            'timestamp': datetime.now().isoformat(),
            'risk_score': risk_score,
            'behavior': data.get('behavior'),
            'dominant_emotion': data.get('dominant_emotion'),
            'blink_count': data.get('blink_count'),
            'lip_smacking': data.get('lip_smacking', False),
            'location': {'lat': lat, 'lon': lon},
            'dataset_correlation': {
                'matched_pattern': symptom_type,
                'confidence_score': correlation
            }
        }
        
        all_seizures = load_data()
        all_seizures.append(seizure_entry)
        save_data(all_seizures)
        
        # Trigger Telegram Alert ONLY if risk score is 100%
        if risk_score >= 100:
            behavior = data.get('behavior', 'Unknown')
            maps_link = f"https://www.google.com/maps?q={lat},{lon}" if (lat and lon) else "Location not available"
            
            # 1. Broad Emergency Signal
            send_telegram_alert("🚨 EMERGENCY: The person is not okay! Immediate attention required.")
            
            # 2. Detailed Alert with Integrated Link
            combined_alert = (
                f"⚠️ High seizure risk detected!\n"
                f"📈 Risk Score: {risk_score}%\n"
                f"🧠 Behavior: {behavior}\n"
                f"📍 Map Link: {maps_link}\n"
                f"🚑 Ambulance required immediately."
            )
            send_telegram_alert(combined_alert)
            
            # 3. Native Telegram Map (if coordinates exist)
            if lat and lon:
                print(f"[*] Sending Location to Telegram: {lat}, {lon}")
                send_telegram_location(lat, lon)
            else:
                print("[!] ALERT: No coordinates available for this detection.")
                send_telegram_alert("⚠️ Alert: Location could not be retrieved from the device.")
        
        elif risk_score >= 40: # MODERATE (Log to file only, no Telegram)
            pass

        print(f"[*] Logged Event: {symptom_type} (Confidence: {correlation}%)")
        return jsonify({'status': 'success', 'correlation': correlation, 'type': symptom_type}), 201
    except Exception as e:
        print(f"[!] Error: {str(e)}")
        return jsonify({'status': 'error', 'message': str(e)}), 500

@app.route('/api/seizures', methods=['GET'])
def get_seizures():
    return jsonify(load_data())

@app.route('/api/signup', methods=['POST'])
def signup():
    data = request.json
    name = data.get('name')
    email = data.get('email')
    password = data.get('password')

    if not name or not email or not password:
        return jsonify({'status': 'error', 'message': 'Missing required fields'}), 400

    users = load_users()
    if email in users:
        return jsonify({'status': 'error', 'message': 'Email already registered'}), 400

    users[email] = {
        'name': name,
        'password': generate_password_hash(password)
    }
    save_users(users)
    return jsonify({'status': 'success', 'message': 'User registered successfully', 'user': {'name': name, 'email': email}}), 201

@app.route('/api/login', methods=['POST'])
def login():
    data = request.json
    email = data.get('email')
    password = data.get('password')

    if not email or not password:
        return jsonify({'status': 'error', 'message': 'Missing required fields'}), 400

    users = load_users()
    user = users.get(email)

    if user and check_password_hash(user['password'], password):
        return jsonify({
            'status': 'success', 
            'message': 'Login successful', 
            'user': {'name': user['name'], 'email': email}
        }), 200
    
    return jsonify({'status': 'error', 'message': 'Invalid email or password'}), 401

@app.route('/api/doctors', methods=['GET'])
def get_doctors():
    return jsonify(DOCTORS_DATA)


if __name__ == '__main__':
    print("Starting Flask Backend on http://localhost:5000")
    app.run(port=5000, debug=True)
