import requests

TOKEN = "8447648717:AAF0zh9m9GHb2SUkTuwjUoCKRDnvnAM4hds"
# Replace with your Chat ID to test
CHAT_ID = "5427465019" 

def test_telegram():
    if CHAT_ID == "YOUR_CHAT_ID":
        print("[!] Please set CHAT_ID in this script to test.")
        return

    print(f"[*] Sending test messages to Chat ID: {CHAT_ID}")
    
    # 1. Test Message
    url = f"https://api.telegram.org/bot{TOKEN}/sendMessage"
    payload = {"chat_id": CHAT_ID, "text": "✅ Telegram Bot Test: Connectivity OK!"}
    r = requests.post(url, json=payload)
    print(f"Message State: {r.status_code} - {r.json().get('ok')}")

    # 2. Test Location (Simulating HIGH alert)
    url = f"https://api.telegram.org/bot{TOKEN}/sendLocation"
    payload = {"chat_id": CHAT_ID, "latitude": 12.9716, "longitude": 77.5946} # Bangalore coordinates
    r = requests.post(url, json=payload)
    print(f"Location State: {r.status_code} - {r.json().get('ok')}")
    
    # 3. Test High Risk Formatting
    maps_link = "https://www.google.com/maps?q=12.9716,77.5946"
    alert_text = f"🚨 ALERT LEVEL: HIGH\nPossible seizure detected!\n📍 Live Location: {maps_link}\n🚑 Ambulance required immediately."
    payload = {"chat_id": CHAT_ID, "text": alert_text}
    url = f"https://api.telegram.org/bot{TOKEN}/sendMessage"
    r = requests.post(url, json=payload)
    print(f"High Risk Alert State: {r.status_code} - {r.json().get('ok')}")

if __name__ == "__main__":
    test_telegram()
