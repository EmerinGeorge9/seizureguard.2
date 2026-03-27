import requests
import time

TOKEN = "8447648717:AAF0zh9m9GHb2SUkTuwjUoCKRDnvnAM4hds"
URL = f"https://api.telegram.org/bot{TOKEN}/getUpdates"

def get_chat_id():
    print("Checking for messages to your bot...")
    print(f"Please send a message like 'Hello' to your bot: https://t.me/your_bot_name (replace with your bot username)")
    
    while True:
        try:
            response = requests.get(URL).json()
            if response.get("ok"):
                updates = response.get("result")
                if updates:
                    # Get the last message's chat ID
                    chat_id = updates[-1]["message"]["chat"]["id"]
                    username = updates[-1]["message"]["chat"].get("first_name", "User")
                    print(f"\n[SUCCESS] Found Chat ID: {chat_id} (from {username})")
                    return chat_id
            else:
                print(f"[ERROR] API Error: {response.get('description')}")
        except Exception as e:
            print(f"[ERROR] {e}")
            
        time.sleep(2)
        print(".", end="", flush=True)

if __name__ == "__main__":
    try:
        get_chat_id()
    except KeyboardInterrupt:
        print("\nExiting...")
