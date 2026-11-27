import requests

url = "http://localhost:8000/merge/process"

files = {
    'old_file': open(r'C:\Users\ushakiran\OneDrive\Desktop\Duplicate-Safe-Incremental-Merge-Platform\datasets\kaggle\amazon_old.csv', 'rb'),
    'new_file': open(r'C:\Users\ushakiran\OneDrive\Desktop\Duplicate-Safe-Incremental-Merge-Platform\datasets\kaggle\amazon_new.csv', 'rb'),
}

try:
    response = requests.post(url, files=files, timeout=300)
    print(f"Status code: {response.status_code}")
    
    if response.status_code == 200:
        data = response.json()
        import json
        print(json.dumps(data, indent=2, default=str))
    else:
        print(f"Error: {response.text}")
finally:
    files['old_file'].close()
    files['new_file'].close()