import os
import json
import uuid
import datetime
from pathlib import Path

# Ensure robust DNS SRV resolution for MongoDB Atlas across local routers
try:
    import dns.resolver
    dns.resolver.default_resolver = dns.resolver.Resolver(configure=False)
    dns.resolver.default_resolver.nameservers = ['8.8.8.8', '1.1.1.1', '8.8.4.4']
except Exception:
    pass

from pymongo import MongoClient
from pymongo.errors import ConnectionFailure, ServerSelectionTimeoutError

BASE_DIR = Path(__file__).resolve().parent.parent

try:
    from dotenv import load_dotenv
    load_dotenv(BASE_DIR.parent / '.env')
    load_dotenv(BASE_DIR / '.env')
except ImportError:
    pass

DATA_DIR = BASE_DIR / "data_mongo"
DATA_DIR.mkdir(parents=True, exist_ok=True)

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/")
MONGO_DB_NAME = os.getenv("MONGO_DB_NAME", "skillchain_db")


class FileBackedCollection:
    """
    Fallback MongoDB-compatible collection that persists documents to JSON files.
    Used seamlessly when local or remote MongoDB daemon is offline.
    """
    def __init__(self, name):
        self.name = name
        self.file_path = DATA_DIR / f"{name}.json"
        if not self.file_path.exists():
            with open(self.file_path, "w", encoding="utf-8") as f:
                json.dump([], f, indent=2)

    def _read_data(self):
        try:
            with open(self.file_path, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception:
            return []

    def _write_data(self, data):
        with open(self.file_path, "w", encoding="utf-8") as f:
            json.dump(data, f, indent=2, default=str)

    def _matches(self, doc, query):
        if not query:
            return True
        for key, val in query.items():
            if key == "$or" and isinstance(val, list):
                if not any(self._matches(doc, subq) for subq in val):
                    return False
                continue
            if key == "$and" and isinstance(val, list):
                if not all(self._matches(doc, subq) for subq in val):
                    return False
                continue

            doc_val = doc.get(key)
            if isinstance(val, dict):
                # Handle mongo operators like $in, $nin, $ne, $regex, $gt, $lt, $gte, $lte
                for op, op_val in val.items():
                    if op == "$in" and doc_val not in op_val:
                        return False
                    elif op == "$nin" and doc_val in op_val:
                        return False
                    elif op == "$ne" and doc_val == op_val:
                        return False
                    elif op == "$regex":
                        import re
                        pattern = re.compile(str(op_val), re.IGNORECASE)
                        if not pattern.search(str(doc_val or "")):
                            return False
                    elif op == "$gt" and not (doc_val > op_val):
                        return False
                    elif op == "$gte" and not (doc_val >= op_val):
                        return False
                    elif op == "$lt" and not (doc_val < op_val):
                        return False
                    elif op == "$lte" and not (doc_val <= op_val):
                        return False
            else:
                if str(doc_val) != str(val) and doc_val != val:
                    return False
        return True

    def insert_one(self, document):
        data = self._read_data()
        doc = dict(document)
        if "_id" not in doc:
            doc["_id"] = uuid.uuid4().hex
        else:
            doc["_id"] = str(doc["_id"])
        
        now = datetime.datetime.utcnow().isoformat()
        if "created_at" not in doc:
            doc["created_at"] = now
        if "updated_at" not in doc:
            doc["updated_at"] = now

        data.append(doc)
        self._write_data(data)

        class InsertResult:
            def __init__(self, inserted_id):
                self.inserted_id = inserted_id
        return InsertResult(doc["_id"])

    def find_one(self, query=None):
        data = self._read_data()
        for doc in data:
            if self._matches(doc, query):
                return dict(doc)
        return None

    def find(self, query=None, sort=None, limit=None, skip=None):
        data = self._read_data()
        results = [dict(doc) for doc in data if self._matches(doc, query)]
        if sort:
            # sort: [('created_at', -1)]
            for field, direction in reversed(sort):
                results.sort(key=lambda x: str(x.get(field, "")), reverse=(direction == -1))
        if skip:
            results = results[skip:]
        if limit:
            results = results[:limit]
        return results

    def update_one(self, query, update, upsert=False):
        data = self._read_data()
        matched_count = 0
        modified_count = 0
        updated = False

        for i, doc in enumerate(data):
            if self._matches(doc, query):
                matched_count = 1
                if "$set" in update:
                    for k, v in update["$set"].items():
                        doc[k] = v
                    doc["updated_at"] = datetime.datetime.utcnow().isoformat()
                    modified_count = 1
                    updated = True
                if "$inc" in update:
                    for k, v in update["$inc"].items():
                        doc[k] = (doc.get(k) or 0) + v
                    doc["updated_at"] = datetime.datetime.utcnow().isoformat()
                    modified_count = 1
                    updated = True
                data[i] = doc
                break

        if not updated and upsert:
            new_doc = dict(query) if query else {}
            if "$set" in update:
                new_doc.update(update["$set"])
            new_doc["_id"] = uuid.uuid4().hex
            data.append(new_doc)
            modified_count = 1

        if updated or upsert:
            self._write_data(data)

        class UpdateResult:
            def __init__(self, matched, modified):
                self.matched_count = matched
                self.modified_count = modified
        return UpdateResult(matched_count, modified_count)

    def delete_one(self, query):
        data = self._read_data()
        deleted_count = 0
        for i, doc in enumerate(data):
            if self._matches(doc, query):
                del data[i]
                deleted_count = 1
                break
        if deleted_count > 0:
            self._write_data(data)

        class DeleteResult:
            def __init__(self, count):
                self.deleted_count = count
        return DeleteResult(deleted_count)

    def count_documents(self, query=None):
        data = self._read_data()
        return len([doc for doc in data if self._matches(doc, query)])


class DatabaseManager:
    def __init__(self):
        self.client = None
        self.db = None
        self.mode = "fallback"
        self._init_connection()

    def _init_connection(self):
        try:
            self.client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=8000)
            # Test connection
            self.client.admin.command('ping')
            self.db = self.client[MONGO_DB_NAME]
            self.mode = "mongodb"
            # Safely mask URI credentials for terminal display
            import re
            masked_uri = re.sub(r'://([^:]+):([^@]+)@', r'://\1:****@', MONGO_URI)
            print(f"[SkillChain DB] Successfully connected to live MongoDB: {MONGO_DB_NAME} at {masked_uri}")
        except Exception as e:
            print(f"[SkillChain DB] MongoDB connection failed or unreachable ({e}). Using file-backed MongoDB collection engine in {DATA_DIR}.")
            self.mode = "fallback"

    def get_collection(self, collection_name):
        if self.mode == "mongodb":
            try:
                return self.db[collection_name]
            except Exception:
                return FileBackedCollection(collection_name)
        return FileBackedCollection(collection_name)


db_manager = DatabaseManager()

# Export collection accessors
users_col = db_manager.get_collection("users")
skills_col = db_manager.get_collection("skills")
bookings_col = db_manager.get_collection("bookings")
transactions_col = db_manager.get_collection("transactions")
messages_col = db_manager.get_collection("messages")
certificates_col = db_manager.get_collection("certificates")
reviews_col = db_manager.get_collection("reviews")
settings_col = db_manager.get_collection("platform_settings")
