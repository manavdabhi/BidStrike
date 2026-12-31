"""Create and verify a private SQLite snapshot while the app is running."""

import argparse
import os
import sqlite3
from contextlib import closing
from pathlib import Path


def backup(source, target):
    source = source.resolve(strict=True)
    fd = os.open(target, os.O_EXCL | os.O_CREAT | os.O_WRONLY, 0o600)
    os.close(fd)
    try:
        with closing(sqlite3.connect(source.as_uri() + "?mode=ro", uri=True)) as live:
            with closing(sqlite3.connect(target)) as copy:
                live.backup(copy)
                if copy.execute("PRAGMA integrity_check").fetchall() != [("ok",)]:
                    raise RuntimeError("Snapshot failed integrity check")
                if copy.execute("PRAGMA foreign_key_check").fetchone():
                    raise RuntimeError("Snapshot contains invalid references")
    except BaseException:
        target.unlink()
        raise


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("destination", type=Path)
    args = parser.parse_args()
    backup(args.source, args.destination)
