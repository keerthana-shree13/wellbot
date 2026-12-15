
"""Shared MongoDB client and database handle for WellBot."""

import logging
import os
from pathlib import Path

from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient
from pymongo import ASCENDING, DESCENDING, IndexModel

load_dotenv(Path(__file__).parent / ".env")

logger = logging.getLogger(__name__)

mongo_url = os.environ["MONGO_URL"]
db_name = os.environ["DB_NAME"]

client = None
_database = None


class DatabaseProxy:
    """Keep a stable shared database reference for existing routers."""

    def __getattr__(self, name):
        if _database is None:
            raise RuntimeError("MongoDB has not been initialized")
        return getattr(_database, name)

    def __getitem__(self, name):
        if _database is None:
            raise RuntimeError("MongoDB has not been initialized")
        return _database[name]


db = DatabaseProxy()
def get_database():
    if _database is None:
        raise RuntimeError("MongoDB has not been initialized")
    return _database


INDEXES: dict[str, list[IndexModel]] = {
    "status_checks": [
        IndexModel([("timestamp", DESCENDING)], name="timestamp_desc")
    ],
    "users": [
        IndexModel([("id", ASCENDING)], name="user_id", unique=True),
        IndexModel([("email", ASCENDING)], name="user_email", unique=True),
    ],
    "conversations": [
        IndexModel(
            [("user_id", ASCENDING), ("updated_at", DESCENDING)],
            name="owner_updated",
        )
    ],
}


async def init_database():
    global client, _database

    client = AsyncIOMotorClient(
        mongo_url,
        serverSelectionTimeoutMS=10000,
    )

    _database = client[db_name]

    await client.admin.command("ping")
    logger.info("MongoDB connection successful")


async def ensure_indexes():
    if _database is None:
        raise RuntimeError("MongoDB has not been initialized")

    for collection, models in INDEXES.items():
        for model in models:
            await _database[collection].create_indexes([model])

    logger.info("MongoDB indexes initialized")


async def close_database():
    global client, _database

    if client is not None:
        client.close()
        client = None
        _database = None
        logger.info("MongoDB connection closed")
