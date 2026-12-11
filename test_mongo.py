
import asyncio
from backend.db import client

async def main():
    try:
        result = await client.admin.command("ping")
        print("MongoDB connection successful:", result)
    except Exception as e:
        print("MongoDB connection failed:", repr(e))
    finally:
        client.close()

asyncio.run(main())
