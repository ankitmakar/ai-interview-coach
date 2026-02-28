"""
Background Worker
Handles async tasks like video processing, batch analysis, and cleanup.
Run separately: python worker.py
"""
import asyncio
import os
import sys
from datetime import datetime, timedelta

sys.path.append(os.path.join(os.path.dirname(__file__), '..'))
sys.path.append(os.path.join(os.path.dirname(__file__), '../ai-services/analysis'))

from backend.database.connection import connect_db, get_db


async def cleanup_old_sessions(days_old: int = 7):
    """Remove sessions older than N days"""
    db = get_db()
    cutoff = (datetime.utcnow() - timedelta(days=days_old)).isoformat()
    result = await db.sessions.delete_many({
        "created_at": {"$lt": cutoff},
        "status": "active"  # Only delete incomplete old sessions
    })
    print(f"Cleaned up {result.deleted_count} old sessions")


async def run_worker():
    print("🔧 Background worker starting...")
    await connect_db()

    while True:
        try:
            print(f"[{datetime.now().strftime('%H:%M:%S')}] Worker heartbeat")
            # Run cleanup every 24 hours in production
            # await cleanup_old_sessions()
            await asyncio.sleep(60)  # Check every minute
        except Exception as e:
            print(f"Worker error: {e}")
            await asyncio.sleep(10)


if __name__ == "__main__":
    asyncio.run(run_worker())
