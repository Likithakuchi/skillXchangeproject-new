"""
Skill Chain - Data Migration to MongoDB Atlas
Migrates all local file-backed collection documents in data_mongo/
into the live MongoDB Atlas cluster database.
"""
import os
import json
from pathlib import Path
from dotenv import load_dotenv

# Ensure robust DNS SRV resolution for MongoDB Atlas across local routers
try:
    import dns.resolver
    dns.resolver.default_resolver = dns.resolver.Resolver(configure=False)
    dns.resolver.default_resolver.nameservers = ['8.8.8.8', '1.1.1.1', '8.8.4.4']
except Exception:
    pass

from pymongo import MongoClient

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR.parent / ".env")
load_dotenv(BASE_DIR / ".env")

MONGO_URI = os.getenv("MONGO_URI")
MONGO_DB_NAME = os.getenv("MONGO_DB_NAME", "skillchain_db")
DATA_DIR = BASE_DIR / "data_mongo"

def migrate():
    print("=" * 60)
    print("SKILL CHAIN: MIGRATING DATA TO MONGODB ATLAS")
    print("=" * 60)
    print(f"Target Database: {MONGO_DB_NAME}")
    
    if not MONGO_URI:
        print("[ERROR] MONGO_URI environment variable not found!")
        return

    try:
        client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=10000)
        client.admin.command('ping')
        print("[SUCCESS] Successfully connected and authenticated to MongoDB Atlas cluster!")
    except Exception as e:
        print(f"[ERROR] Failed to connect to MongoDB Atlas: {e}")
        return

    db = client[MONGO_DB_NAME]
    
    json_files = list(DATA_DIR.glob("*.json"))
    if not json_files:
        print(f"[WARN] No JSON files found in {DATA_DIR}")
        return

    total_migrated = 0
    for jf in json_files:
        collection_name = jf.stem
        try:
            with open(jf, "r", encoding="utf-8") as f:
                docs = json.load(f)
        except Exception as err:
            print(f"[ERROR] Could not read {jf.name}: {err}")
            continue

        if not isinstance(docs, list):
            print(f"[WARN] Skipping {jf.name}: expected list, got {type(docs)}")
            continue

        col = db[collection_name]
        inserted = 0
        updated = 0
        
        for doc in docs:
            if not isinstance(doc, dict):
                continue
            doc_id = doc.get("_id")
            if not doc_id:
                res = col.insert_one(doc)
                doc["_id"] = res.inserted_id
                inserted += 1
            else:
                # Upsert to avoid duplicate keys while keeping existing records updated
                res = col.replace_one({"_id": doc_id}, doc, upsert=True)
                if res.upserted_id is not None:
                    inserted += 1
                else:
                    updated += 1
        
        total_migrated += (inserted + updated)
        count_in_db = col.count_documents({})
        print(f" -> Collection '{collection_name}': {len(docs)} documents processed ({inserted} inserted, {updated} updated). Total in Atlas: {count_in_db}")

    print("=" * 60)
    print(f"[COMPLETED] Successfully migrated {total_migrated} documents to MongoDB Atlas!")
    print("=" * 60)

if __name__ == "__main__":
    migrate()
